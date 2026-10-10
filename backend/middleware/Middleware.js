const jwt = require("jsonwebtoken");

const middleware = (req,res,next) =>{
const header = req.headers.authorization;
if(!header){
    return res.status(401).json({
            message: "Access token missing"
        });
}
     try {

        const user = jwt.verify(
            header,
            process.env.jwtsecret
        );

        req.user = user;

        next();

    } catch(error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });

    }
}

module.exports = middleware;