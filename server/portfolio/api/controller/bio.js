import Bio from "../../models/bio";

exports.bio_list = function (req, res) {
    Bio.find({}, function (err, bio) {
        if (err) return next(err);
        res.send(bio);
    })
};

exports.bio_details = function (req, res) {
    Bio.findById(req.params.id, function (err, bio) {
        if (err) return next(err);
        res.send(bio);
    })
};
