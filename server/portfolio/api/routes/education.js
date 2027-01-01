import express from 'express';
import education_controller from "../controller/education";

const router = express.Router();

router.get('/', education_controller.education_list);

router.get('/:id', education_controller.education_details);

module.exports = router;
