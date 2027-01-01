import express from 'express';
import * as skill_controller from "../controller/skill";

const router = express.Router();

router.get('/', skill_controller.skill_list);

router.get('/:id', skill_controller.skill_details);

export default router;
