import Work from "../../models/work";

exports.work_list = function (req, res) {
    Work.find({}, function (err, work) {
        if (err) return next(err);
        res.send(work);
    })
};

exports.work_details = function (req, res) {
    Work.findById(req.params.id, function (err, work) {
        if (err) return next(err);
        res.send(work);
    })
};
