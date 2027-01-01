import Skill from "../../models/skill";

exports.skill_list = function (req, res) {
    Skill.find({ visible: true }, {visible: 0}, function (err, skill) {
        if (err) return next(err);
        res.send(skill);
    })
};

exports.skill_details = function (req, res) {
    Skill.findById(req.params.id, function (err, skill) {
        if (err) return next(err);
        res.send(skill);
    })
};
