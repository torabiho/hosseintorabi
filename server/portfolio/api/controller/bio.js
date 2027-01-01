import Bio from "../../models/bio";

export const bio_list = function (req, res) {
    Bio.find({}, function (err, bio) {
        if (err) return next(err);
        res.send(bio);
    })
};

export const bio_details = function (req, res) {
    Bio.findById(req.params.id, function (err, bio) {
        if (err) return next(err);
        res.send(bio);
    })
};
