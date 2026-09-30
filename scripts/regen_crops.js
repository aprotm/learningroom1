const sharp = require('sharp');
const path = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/';

async function crop() {
  await sharp(path + 'exam_room_dl_q14_full.png')
    .extract({ left: 30, top: 100, width: 700, height: 620 })
    .toFile(path + 'exam_room_dl_q14_crop.png');

  await sharp(path + 'exam_room_dl_q12_full.png')
    .extract({ left: 30, top: 100, width: 700, height: 380 })
    .toFile(path + 'exam_room_dl_q12_crop.png');

  await sharp(path + 'exam_room_6nam4nu_full.png')
    .extract({ left: 30, top: 100, width: 700, height: 650 })
    .toFile(path + 'exam_room_6nam4nu_crop.png');

  await sharp(path + 'exam_room_tabular_q44_full.png')
    .extract({ left: 30, top: 100, width: 700, height: 550 })
    .toFile(path + 'exam_room_tabular_q44_crop.png');

  console.log('All crops regenerated cleanly.');
}
crop().catch(console.error);
