import express from 'express';
import bio_controller from "../controller/bio";

const router = express.Router();

router.get('/', bio_controller.bio_list);

router.get('/:id', bio_controller.bio_details);

module.exports = router;