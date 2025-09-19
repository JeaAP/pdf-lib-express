import { Router } from "express";
import { generatePDFController, modifyPDFController, exportRecapt } from "../controllers/pdf.controller";

const router = Router();

router.post("/generatepdf", generatePDFController);
router.post("/modifypdf", modifyPDFController);
router.get("/recapt", exportRecapt);

export default router;
