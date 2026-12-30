import { Client, handle_file } from "@gradio/client";

const SPACE_ID = "AhmedAbdo0001/dental-api";

async function predict(file, endpoint, dependencies) {
  if (!(file instanceof Blob)) {
    throw new Error("An X-ray image is required");
  }

  const connect = dependencies.connect ?? ((spaceId) => Client.connect(spaceId));
  const handleFile = dependencies.handleFile ?? handle_file;
  const client = await connect(SPACE_ID);
  const response = await client.predict(endpoint, {
    image: handleFile(file),
  });

  if (!Array.isArray(response?.data) || response.data.length < 2) {
    throw new Error("The dental analysis API returned an invalid response");
  }
  if (typeof response.data[0]?.url !== "string" || !response.data[0].url.trim()) {
    throw new Error("The dental analysis API returned an invalid image URL");
  }

  let imageUrl;
  try {
    imageUrl = new URL(response.data[0].url);
  } catch {
    throw new Error("The dental analysis API returned an invalid image URL");
  }
  if (imageUrl.protocol !== "https:") {
    throw new Error("The dental analysis API returned an invalid image URL");
  }

  return [response.data[0].url, response.data[1]];
}

export async function detectDiseases(file, dependencies = {}) {
  const [imageUrl, report] = await predict(file, "/diseases", dependencies);
  if (report === undefined) {
    throw new Error("The dental analysis API returned an invalid disease report");
  }

  return { imageUrl, report };
}

export async function segmentTeeth(file, dependencies = {}) {
  const [imageUrl, teethCount] = await predict(file, "/segmentation", dependencies);
  if (!Number.isInteger(teethCount) || teethCount < 0) {
    throw new Error("The dental analysis API returned an invalid teeth count");
  }

  return { imageUrl, teethCount };
}
