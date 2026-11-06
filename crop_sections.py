from PIL import Image
import os

artifact_dir = "C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb"
im = Image.open(os.path.join(artifact_dir, "9study_full_page.png"))

# 1. Stats Counter Section (Y: 800 - 1200)
stats_crop = im.crop((0, 750, 1440, 1250))
stats_crop.save(os.path.join(artifact_dir, "9study_sec_stats.png"))

# 2. Mascot & Features (Y: 1250 - 2400)
features_crop = im.crop((0, 1250, 1440, 2400))
features_crop.save(os.path.join(artifact_dir, "9study_sec_features.png"))

# 3. Exam Catalog (Y: 3400 - 4500)
catalog_crop = im.crop((0, 3400, 1440, 4500))
catalog_crop.save(os.path.join(artifact_dir, "9study_sec_catalog.png"))

print("Cropped sections saved successfully!")
