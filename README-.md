# AI Dental Disease Detection Platform

An app that reads a panoramic dental X-ray and answers the two questions a dentist asks first: **how many teeth, and what is wrong with them.** It numbers every tooth, marks the lesions, and keeps each patient's X-rays and readings together.

`React` · `Vite` · `Tailwind` · `Detectron2 (Faster R-CNN)` · `U-Net` · `OpenCV` · `Gradio` · `Hugging Face Spaces`

**Live demo:** [ai-dental-disease-detection-platfor-phi.vercel.app](https://ai-dental-disease-detection-platfor-phi.vercel.app/)
**Model API:** [huggingface.co/spaces/AhmedAbdo0001/dental-api](https://huggingface.co/spaces/AhmedAbdo0001/dental-api)

![The platform's home screen](docs/screenshot.png)

## What it does

- Segments the teeth and counts them, even where two teeth touch.
- Numbers each tooth by quadrant and position.
- Detects caries, deep caries, impacted teeth and periapical lesions, and attaches every finding to a specific tooth number.
- Returns the annotated X-ray plus a structured report of what it found and what it could not place.
- Keeps a patient's X-rays and their readings in one record instead of a folder of loose images.

## How it works

The React frontend talks to a Gradio API on Hugging Face, which runs two branches.

**Detection.** Four Faster R-CNN detectors find the four quadrants, number the teeth inside each one, and label the lesions.

**Segmentation.** A U-Net produces a tooth mask, and an OpenCV stage splits it into individual teeth.

A lesion is attached to a tooth only when their boxes overlap above IoU 0.5. Anything that cannot be matched is reported as unattributed rather than snapped to the nearest tooth, because a wrong tooth number is worse than a missing one.

> What makes this worth reading is not one model but the pipeline: four detectors and a segmentation network feeding a classical computer-vision stage that has to agree on tooth identity before any diagnosis is drawn. That is the part most dental-AI demos skip.

## Results

Tooth segmentation (U-Net), on the validation set: **pixel accuracy 97.3%**, **IoU 90.4%**.

## Run it

```bash
git clone https://github.com/AhmedNoaman01/AI-Dental-Disease-Detection-Platform.git
cd AI-Dental-Disease-Detection-Platform
npm install && npm run dev
```

Nothing to configure: the Space id is a constant and the model API is public.

## Limitations

- **Accounts and patient records live in the browser.** No server, no database, no sync. Clearing site data deletes everything. It is built this way on purpose, so a public demo never holds real medical data. Do not enter real patient data.
- **This is a research project, not a medical device.** It is not clinically validated and its output is not a diagnosis.
- **Panoramic X-rays only.** Bitewings, periapical films and intra-oral photos are outside what the models were trained on.

## Background

Started as a graduation project at the Faculty of Computing and Data Sciences, Alexandria University. It was graded **A** and selected as one of the college's best graduation projects that year.

## Author

**Ahmed Noaman** — [GitHub](https://github.com/AhmedNoaman01) · [LinkedIn](https://linkedin.com/in/ahmed-noaman-karar)
