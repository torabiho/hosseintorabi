import express from 'express';
import * as email_controller from "../controller/email";

const router = express.Router();
router.post('/', email_controller.send_email);

export default router;
