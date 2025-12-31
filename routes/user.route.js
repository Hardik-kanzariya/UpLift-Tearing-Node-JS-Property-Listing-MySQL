const express = require('express');
const userController = require('../controllers/user.controller'); 
const {verifyToken, authorizeRoles} = require('../middleware/auth.utils'); 
const { ROLES } = require('../constants');

const routes = express.Router();


// -------------------- User Self Routes --------------------
routes.get('/profile', verifyToken, userController.getUserProfile);
routes.get('/', userController.getUser);

// -------------------- Admin Routes --------------------
routes.get("/get/:id", userController.getUserById)
routes.get("/all", authorizeRoles('admin'), userController.getAllUsers)
routes.get("/profile/review-stats", verifyToken, userController.getUserProfile);
routes.put('/update/:id', verifyToken, userController.updateUser);
routes.delete('/delete/:id', authorizeRoles('admin'), verifyToken, userController.deleteUser);

// -------------------- Email & Password --------------------
routes.post('/send-email-otp', verifyToken, userController.sendEmailOtp);
routes.post('/verify-email', verifyToken, userController.verifyEmail);
routes.post('/send-reset-password-email', verifyToken, userController.sendResetPasswordEmail);
routes.post('/reset-password', verifyToken, userController.resetPassword);

module.exports = routes;