import express from 'express';
import * as testimonial_controller from "../controller/testimonial";

const router = express.Router();

router.get('/', testimonial_controller.testimonial_list);

router.get('/:id', testimonial_controller.testimonial_details);

export default router;
