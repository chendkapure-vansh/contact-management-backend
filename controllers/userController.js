const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")

//@desc Register a user
//@route POST/api/users/register
//@access public
const registerUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    res.status(400);
    throw new Error("All fields are mandatory");
  }
  // check wheter particular user email address is avaible or not before register
  const userAvailable = await User.findOne({ email }); // why objec it checks the field and value not jus value in model
  if (userAvailable) {
    res.status(400);
    throw new Error("User already registered!");
  }
  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  console.log("Hashed Password: ", hashedPassword);

  // create user
  const user = await User.create({
    username,
    email,
    password: hashedPassword,
  });
  console.log(`User created ${user}`);

  if (user) {
    res.status(201).json({ _id: user.id, email: user.email });
  } else {
    res.status(404);
    throw new Error("User data is not valid");
  }

  res.json({ message: "Register the user" });
});



//@desc login a user
//@route POST/api/users/login
//@access public
const loginUser = asyncHandler(async (req, res) => {

    const {email, password} = req.body;
    if(!email || !password){
        res.status(400);
        throw new Error("All fields are mandatory");
    }

    // now check password in present in database or not i.e user is in database or not

    const user = await User.findOne({email});
    // compare password with hashpassword
    if (user && (await bcrypt.compare(password , user.password))) {
        const accessToken = jwt.sign({
            // need to give payload
            user:{
                username:user.username,
                email:user.email,
                id:user.id,
            },
        }, process.env.ACCESS_TOKEN_SECERT,{expiresIn:"15m"}) 
        res.status(200).json({accessToken});
    }else{
        res.status(401)
        throw Error("email or password is not valid")
    }

});



//@desc current user info
//@route POST/api/users/current
//@access private -> only access to logged in user (client has to pass access token to see this information)
const currentUser = asyncHandler(async (req, res) => {
  res.json(req.user);
});

module.exports = { registerUser, loginUser, currentUser };
