import express from 'express';
import * as work_controller from "../controller/work";

const router = express.Router();

router.get('/', work_controller.work_list);

router.get('/:id', work_controller.work_details);

export default router;
