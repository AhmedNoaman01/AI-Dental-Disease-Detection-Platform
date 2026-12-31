import { detectDiseases, segmentTeeth } from "./dentalAnalysis.js";
import { createLocalPatientStore } from "./localPatientStore.js";

const localPatientStore = createLocalPatientStore();

function isImageBlob(value) {
  return value instanceof Blob && value.type.startsWith("image/");
}

export class AnalysisSaveError extends Error {
  constructor(message, pendingAnalysis, cause) {
    super(message, { cause });
    this.name = "AnalysisSaveError";
    this.pendingAnalysis = pendingAnalysis;
  }
}

async function downloadResultImage(imageUrl) {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Unable to download the processed image (${response.status})`);
  }
  return response.blob();
}

function defaultAnalyze(service, sourceImage) {
  if (service === "diseases") {
    return detectDiseases(sourceImage);
  }
  if (service === "segmentation") {
    return segmentTeeth(sourceImage);
  }
  throw new Error("Analysis service is invalid");
}

async function savePendingAnalysis(pendingAnalysis, dependencies) {
  const downloadImage = dependencies.downloadImage ?? downloadResultImage;
  const store = dependencies.store ?? localPatientStore;
  let resultImage = pendingAnalysis.resultImage;

  if (!isImageBlob(resultImage)) {
    try {
      resultImage = await downloadImage(pendingAnalysis.imageUrl);
      if (!isImageBlob(resultImage)) {
        throw new Error("The processed image response is invalid");
      }
    } catch (error) {
      throw new AnalysisSaveError(
        "Analysis completed, but its processed image could not be saved. Retry saving.",
        { ...pendingAnalysis, resultImage: null },
        error,
      );
    }
  }

  try {
    return await store.addAnalysis(
      pendingAnalysis.accountKey,
      pendingAnalysis.patientId,
      {
        service: pendingAnalysis.service,
        sourceImage: pendingAnalysis.sourceImage,
        resultImage,
        ...(pendingAnalysis.service === "diseases"
          ? { report: pendingAnalysis.report }
          : { teethCount: pendingAnalysis.teethCount }),
      },
    );
  } catch (error) {
    throw new AnalysisSaveError(
      "Analysis completed, but browser storage failed. Retry saving.",
      { ...pendingAnalysis, resultImage },
      error,
    );
  }
}

export async function runAndPersistAnalysis(input, dependencies = {}) {
  if (!input || !["diseases", "segmentation"].includes(input.service)) {
    throw new Error("Analysis service is invalid");
  }
  if (typeof input.accountKey !== "string" || !input.accountKey.trim()) {
    throw new Error("Account key is required");
  }
  if (typeof input.patientId !== "string" || !input.patientId.trim()) {
    throw new Error("Patient ID is required");
  }
  if (!(input.sourceImage instanceof Blob)) {
    throw new Error("An X-ray image is required");
  }

  const analyze = dependencies.analyze ?? defaultAnalyze;
  const output = await analyze(input.service, input.sourceImage);
  if (!output || typeof output.imageUrl !== "string" || !output.imageUrl.trim()) {
    throw new Error("The dental analysis API returned an invalid image URL");
  }

  const resultImageUrl = input.service === "segmentation"
    ? output.maskUrl
    : output.imageUrl;
  if (typeof resultImageUrl !== "string" || !resultImageUrl.trim()) {
    throw new Error("The dental analysis API returned an invalid result image URL");
  }

  const pendingAnalysis = {
    accountKey: input.accountKey,
    patientId: input.patientId,
    service: input.service,
    sourceImage: input.sourceImage,
    imageUrl: resultImageUrl,
    ...(input.service === "diseases"
      ? { report: output.report }
      : { teethCount: output.teethCount }),
    resultImage: null,
  };
  return savePendingAnalysis(pendingAnalysis, dependencies);
}

export async function retrySaveAnalysis(pendingAnalysis, dependencies = {}) {
  if (
    !pendingAnalysis
    || !pendingAnalysis.imageUrl
    || typeof pendingAnalysis.accountKey !== "string"
    || !pendingAnalysis.accountKey.trim()
    || typeof pendingAnalysis.patientId !== "string"
    || !pendingAnalysis.patientId.trim()
    || !["diseases", "segmentation"].includes(pendingAnalysis.service)
  ) {
    throw new Error("Pending analysis is invalid");
  }
  return savePendingAnalysis(pendingAnalysis, dependencies);
}
