import Project from "../../models/project";

export const project_list = function (req, res) {
    Project.find({ visible: true }, {visible: 0}, function (err, project) {
        if (err) return next(err);
        res.send(project);
    })
};

export const project_details = function (req, res) {
    Project.findById(req.params.id, function (err, project) {
        if (err) return next(err);
        res.send(project);
    })
};
