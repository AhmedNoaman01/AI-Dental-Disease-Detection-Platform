# Dental AI workspace

A React and Vite frontend for local patient records and dental X-ray analysis.

## Patient data and privacy

- Patient names, original X-rays, processed images, and analysis results are stored in IndexedDB in the current browser.
- Records are separated in the app by the locally signed-in username. This is a convenience boundary, not secure authentication or encryption; anyone with access to the same browser profile can inspect or change the data.
- Clearing browser/site data, changing browser profiles, or using another device will remove or hide these records. There is no cloud backup or cross-device sync.
- When an analysis is submitted, the selected image is sent to the public `AhmedAbdo0001/dental-api` Hugging Face Space. Patient names, account details, and patient IDs are not sent.
- Disease Detection uses `/diseases` and saves the processed image and report. Tooth Segmentation uses `/segmentation` and saves the processed image and teeth count.
- These are model outputs, not clinically validated diagnoses. The public Space may have usage limits or be unavailable.

The public Space must publish both `/diseases` and `/segmentation` with the expected input/output contract before the live integration is ready. Automated tests mock inference and do not upload patient images.

## Development

```sh
npm install
npm run dev
npm test
npm run build
```
