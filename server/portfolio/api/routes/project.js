import express from 'express';
import project_controller from "../controller/project";

const router = express.Router();

router.get('/', project_controller.project_list);

router.get('/:id', project_controller.project_details);

module.exports = router;
