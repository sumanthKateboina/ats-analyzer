import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const isPdfMime = file.mimetype === "application/pdf";
  const isPdfExt = file.originalname?.toLowerCase().endsWith(".pdf");
  if (isPdfMime || isPdfExt) {
    cb(null, true);
  } else {
    const err = new Error("Only PDF files are allowed");
    err.status = 400;
    cb(err, false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});
