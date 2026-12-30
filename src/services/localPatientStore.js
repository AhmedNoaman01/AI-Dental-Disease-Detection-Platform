const DATABASE_NAME = "dental-patient-workspace";
const DATABASE_VERSION = 1;
const PATIENTS_STORE = "patients";
const ANALYSES_STORE = "analyses";

function requireAccountKey(accountKey) {
  if (typeof accountKey !== "string" || !accountKey.trim()) {
    throw new Error("Account key is required");
  }
}

function requireId(value, label) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label} is required`);
  }
}

function createId() {
  if (typeof globalThis.crypto?.randomUUID !== "function") {
    throw new Error("Secure UUID support is unavailable");
  }
  return globalThis.crypto.randomUUID();
}

function openDatabase(indexedDBApi) {
  if (!indexedDBApi?.open) {
    return Promise.reject(new Error("IndexedDB is unavailable"));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDBApi.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(PATIENTS_STORE)) {
        database.createObjectStore(PATIENTS_STORE, { keyPath: "id" })
          .createIndex("accountKey", "accountKey");
      }
      if (!database.objectStoreNames.contains(ANALYSES_STORE)) {
        const analyses = database.createObjectStore(ANALYSES_STORE, { keyPath: "id" });
        analyses.createIndex("accountKey", "accountKey");
        analyses.createIndex("accountPatient", ["accountKey", "patientId"]);
      }
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to open IndexedDB"));
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

function transact(database, storeNames, mode, run) {
  return new Promise((resolve, reject) => {
    let transaction;
    let result;
    let operationError;

    try {
      transaction = database.transaction(storeNames, mode);
    } catch (error) {
      reject(error);
      return;
    }

    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => {
      reject(operationError ?? transaction.error ?? new Error("IndexedDB transaction failed"));
    };
    transaction.onabort = () => {
      reject(operationError ?? transaction.error ?? new Error("IndexedDB transaction aborted"));
    };

    try {
      run(
        transaction,
        (value) => {
          result = value;
        },
        (error) => {
          operationError = error;
          transaction.abort();
        },
      );
    } catch (error) {
      operationError = error;
      transaction.abort();
    }
  });
}

export function createLocalPatientStore(indexedDBApi = globalThis.indexedDB) {
  let databasePromise;
  const getDatabase = () => {
    databasePromise ??= openDatabase(indexedDBApi);
    return databasePromise;
  };

  return {
    async listPatients(accountKey) {
      requireAccountKey(accountKey);
      const database = await getDatabase();
      return transact(database, PATIENTS_STORE, "readonly", (transaction, setResult) => {
        const request = transaction.objectStore(PATIENTS_STORE)
          .index("accountKey")
          .getAll(accountKey);
        request.onsuccess = () => {
          setResult(request.result.sort(
            (left, right) => left.createdAt.localeCompare(right.createdAt),
          ));
        };
      });
    },

    async addPatient(accountKey, name) {
      requireAccountKey(accountKey);
      if (typeof name !== "string" || !name.trim()) {
        throw new Error("Patient name is required");
      }

      const patient = {
        id: createId(),
        accountKey,
        name: name.trim(),
        createdAt: new Date().toISOString(),
      };
      const database = await getDatabase();
      return transact(database, PATIENTS_STORE, "readwrite", (transaction, setResult) => {
        const request = transaction.objectStore(PATIENTS_STORE).add(patient);
        request.onsuccess = () => setResult(patient);
      });
    },

    async deletePatient(accountKey, patientId) {
      requireAccountKey(accountKey);
      requireId(patientId, "Patient ID");
      const database = await getDatabase();

      return transact(database, [PATIENTS_STORE, ANALYSES_STORE], "readwrite", (
        transaction,
        setResult,
        abort,
      ) => {
        const patients = transaction.objectStore(PATIENTS_STORE);
        const analyses = transaction.objectStore(ANALYSES_STORE);
        const patientRequest = patients.get(patientId);
        patientRequest.onsuccess = () => {
          const patient = patientRequest.result;
          if (!patient || patient.accountKey !== accountKey) {
            abort(new Error("Patient not found"));
            return;
          }

          const cursorRequest = analyses.index("accountPatient")
            .openCursor([accountKey, patientId]);
          cursorRequest.onsuccess = () => {
            const cursor = cursorRequest.result;
            if (cursor) {
              cursor.delete();
              cursor.continue();
              return;
            }

            patients.delete(patientId);
            setResult();
          };
        };
      });
    },

    async listAnalyses(accountKey, patientId) {
      requireAccountKey(accountKey);
      requireId(patientId, "Patient ID");
      const database = await getDatabase();
      return transact(database, ANALYSES_STORE, "readonly", (transaction, setResult) => {
        const request = transaction.objectStore(ANALYSES_STORE)
          .index("accountPatient")
          .getAll([accountKey, patientId]);
        request.onsuccess = () => {
          setResult(request.result.sort(
            (left, right) => right.createdAt.localeCompare(left.createdAt),
          ));
        };
      });
    },

    async addAnalysis(accountKey, patientId, analysis) {
      requireAccountKey(accountKey);
      requireId(patientId, "Patient ID");
      if (!analysis || !["diseases", "segmentation"].includes(analysis.service)) {
        throw new Error("Analysis service is invalid");
      }
      if (!(analysis.sourceImage instanceof Blob) || !(analysis.resultImage instanceof Blob)) {
        throw new Error("Analysis images are required");
      }
      if (analysis.service === "diseases" && analysis.report === undefined) {
        throw new Error("Disease report is required");
      }
      if (
        analysis.service === "segmentation"
        && (!Number.isInteger(analysis.teethCount) || analysis.teethCount < 0)
      ) {
        throw new Error("Teeth count must be a non-negative integer");
      }

      const record = {
        id: createId(),
        accountKey,
        patientId,
        service: analysis.service,
        sourceImage: analysis.sourceImage,
        resultImage: analysis.resultImage,
        createdAt: new Date().toISOString(),
        ...(analysis.service === "diseases"
          ? { report: analysis.report }
          : { teethCount: analysis.teethCount }),
      };
      const database = await getDatabase();
      return transact(database, [PATIENTS_STORE, ANALYSES_STORE], "readwrite", (
        transaction,
        setResult,
        abort,
      ) => {
        const patientRequest = transaction.objectStore(PATIENTS_STORE).get(patientId);
        patientRequest.onsuccess = () => {
          if (patientRequest.result?.accountKey !== accountKey) {
            abort(new Error("Patient not found"));
            return;
          }
          const request = transaction.objectStore(ANALYSES_STORE).add(record);
          request.onsuccess = () => setResult(record);
        };
      });
    },
  };
}
