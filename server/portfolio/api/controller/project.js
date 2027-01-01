import Project from "../../models/project";

exports.project_list = function (req, res) {
    Project.find({ visible: true }, {visible: 0}, function (err, project) {
        if (err) return next(err);
        res.send(project);
    })
};

exports.project_details = function (req, res) {
    Project.findById(req.params.id, function (err, project) {
        if (err) return next(err);
        res.send(project);
    })
};
