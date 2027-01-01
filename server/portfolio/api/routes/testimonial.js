import express from 'express';
import testimonial_controller from "../controller/testimonial";

const router = express.Router();

router.get('/', testimonial_controller.testimonial_list);

router.get('/:id', testimonial_controller.testimonial_details);

module.exports = router;
