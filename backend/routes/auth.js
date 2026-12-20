const express = require('express');
const User = require('../models/User');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');
var fetchuser = require('../middleware/fetchuser');


//ROUTE 1: create a User using : POST "/api/auth/createuser". No login required
router.post('/createuser', [
    body('name', 'Enter a valid name').isLength({ min: 3 }),
    body('email', 'Enter a valid email').isEmail(),
    body('password', 'password must be at least 5 characters').isLength({ min: 5 }),
], async (req, res) => {
    let success = false;

    //if there are errors, return bad request and the errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: errors.array()[0].msg
        });
    }

    try {
        //check whether the user with this email exists already

        let user = await User.findOne({ email: req.body.email });
        if (user) {
            return res.status(400).json({ success, error: "Sorry a user with this email already exists" })
        }

        const salt = await bcrypt.genSalt(10);
        const secPass = await bcrypt.hash(req.body.password, salt);

        //create a new user
        user = await User.create({
            name: req.body.name,
            password: secPass,
            email: req.body.email,
        });

        const data = {
            user: {
                id: user.id
            }
        }
        const JWT_SECRET = process.env.JWT_SECRET || "mysecretkey";
        const authToken = jwt.sign(data, JWT_SECRET);



        //res.json(user)
        success = true;
        res.json({ success, authToken })

    } catch (err) {
        console.log(err);
        res.status(500).send("enternal server error");
    }
})


//ROUTE 2:Authenticate a User using : POST "/api/auth/Login". No login required
router.post('/login', [
    body('email', 'Enter a valid email').isEmail(),
        body('password', 'Password cannot be blank').exists(),
       
], async (req, res) => {
    let success = false

    //if there are errors, return bad request and the errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: errors.array()[0].msg
        });
    }

    const { email, password } = req.body;
    try {
     let user = await User.findOne({email});
          if (!user) {
            return res.status(400).json({
                success: false,  // 
                error: "Incorrect email. Please try again"
            });
        }

         const passwordCompare = await bcrypt.compare(password, user.password);
        if (!passwordCompare) {
            return res.status(400).json({
                success: false, // 
                error: "Incorrect password. Please try again"
            });
        }
         
       
        const data = {
            user: {
                id: user.id
            }
        }
        const JWT_SECRET = process.env.JWT_SECRET || "mysecretkey";
        const authToken = jwt.sign(data, JWT_SECRET);
        
        success = true;
         res.json({ success, authToken })


    
    } catch (err) {
        console.log(err);
        res.status(500).send("internal server error");
    }


})

//ROUTE 3:Get logged in User detail using : POST "/api/auth/getuser".Login required
router.post('/getuser', fetchuser, async (req, res) => {
     try{
        const user = await User.findById(req.user.id).select("-password");
        res.send(user)
    }catch(error){
     console.log(error);
        res.status(500).send("internal server error");
}
})

module.exports = router