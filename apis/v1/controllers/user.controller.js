const User = require("../models/user.model");
const ForgotPassword = require("../models/forgot-password.model");
const md5 = require("md5");

const generateHelper = require("../../../helpers/generate");

// [POST] /api/v1/users/register
module.exports.register = async (req, res) => {
  req.body.password = md5(req.body.password);

  const existEmail = await User.findOne({
    email: req.body.email,
    deleted: false,
  });

  if (existEmail) {
    res.json({
      code: 400,
      message: "Email is already existed!",
    });
  } else {
    const user = new User({
      fullName: req.body.fullName,
      email: req.body.email,
      password: req.body.password,
    });

    user.save();

    const token = user.token;
    res.cookie("token", token);

    res.json({
      code: 200,
      message: "Created new account!",
      token: token,
    });
  }
};

// // [POST] /api/v1/users/login
module.exports.login = async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  const user = User.findOne({
    email: email,
    deleted: false,
  });

  if (!user) {
    res.json({
      code: 400,
      message: "Email is not exist!",
    });
    return;
  }

  if (md5(password) != user.password) {
    res.json({
      code: 400,
      message: "Password is not correct!",
    });
    return;
  }

  const token = user.token;
  res.cookie("token", token);

  res.json({
    code: 200,
    message: "Login success!",
    token: token,
  });
};

// [POST] /api/v1/users/password/forgot
module.exports.forgotPassword = async (req, res) => {
  const email = req.body.email;

  const user = User.findOne({
    email: email,
    deleted: false,
  });

  if (!user) {
    res.json({
      code: 400,
      message: "Email is not exist!",
    });
    return;
  }

  const otp = generateHelper.generateRandomNumber(8);
  const expireTime = 5;

  const objForgotPassword = {
    email: email,
    otp: otp,
    expireAt: Date.now() + expireTime * 60 * 1000,
  };

  const forgotPassword = new ForgotPassword(objForgotPassword);
  forgotPassword.save();

  res.json({
    code: 200,
  });
};

// [POST] /api/v1/users/password/otp
module.exports.otp = async (req, res) => {
  const email = req.body.email;
  const otp = req.body.otp;

  const existedOtp = await ForgotPassword.findOne({
    email: email,
    otp: otp,
  });

  if (!existedOtp) {
    res.json({
      code: 400,
      message: "OTP code is not valid!",
    });
    return;
  }

  const user = await User.findOne({
    email: email,
  });

  const token = user.token;
  res.cookie("token", token);

  res.json({
    code: 200,
    message: "Auth Successfully",
    token: token,
  });
};

// [POST] /api/v1/users/password/reset
module.exports.reset = async (req, res) => {
  const password = req.body.password;
  const token = req.cookies.token;

  const user = await User.findOne({
    token: token,
    deleted: false,
  });

  if (md5(password) == user.password) {
    res.json({
      code: 400,
      message: "Password is not correct!",
    });
    return;
  }

  await User.updateOne({ token: token }, { password: md5(password) });

  res.json({
    code: 200,
    message: "Update Password Successful!",
  });
};

// [GET] /api/v1/users/detail
module.exports.detail = async (req, res) => {
  res.json({
    code: 200,
    message: "Success!",
    user: req.user,
  });
};

// [GET] /api/v1/users/list
module.exports.list = async (req, res) => {
  const users = await User.find({ deleted: false }).select("fullName email");

  res.json({
    code: 200,
    message: "Success",
    users: users,
  });
};
