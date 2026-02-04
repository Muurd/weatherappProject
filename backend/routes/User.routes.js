const express = require('express');
const router = express.Router()
const userController = require('../controllers/User.controller');
const AuthorizationMiddlware = require('../middlewares/Auth.middlware')

router.post('/register',userController.register);
router.post('/login',userController.login)

module.exports = router;