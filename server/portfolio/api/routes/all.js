import express from 'express';
import * as all_controller from "../controller/all";

const router = express.Router();

router.get('/', all_controller.all_list);

export default router;
