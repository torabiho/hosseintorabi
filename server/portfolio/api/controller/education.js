import Education from "../../models/education";

exports.education_list = function (req, res, next) {
  Education.find({ visible: true }, { visible: 0 }, function (err, education) {
    if (err) return next(err);
    res.send(education);
  });
};

exports.education_details = function (req, res, next) {
  Education.findById(req.params.id, function (err, education) {
    if (err) return next(err);
    res.send(education);
  });
};
