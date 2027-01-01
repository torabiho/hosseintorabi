import Testimonial from "../../models/testimonial";

exports.testimonial_list = function (req, res) {
    Testimonial.find({ visible: true }, {visible: 0}, function (err, testimonial) {
        if (err) return next(err);
        res.send(testimonial);
    })
};

exports.testimonial_details = function (req, res) {
    Testimonial.findById(req.params.id, function (err, testimonial) {
        if (err) return next(err);
        res.send(testimonial);
    })
};
