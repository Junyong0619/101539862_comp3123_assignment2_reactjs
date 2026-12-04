const { upload } = require('../middleware/upload');
const express = require('express');
const { protect } = require('../middleware/auth');
const { runValidation, createEmployeeRules, updateEmployeeRules, eidParamRule, eidQueryRule, searchQueryRules } 
= require('../middleware/validate');
const { getEmployees, createEmployee, getEmployeeById, updateEmployee, deleteEmployee, searchEmployees } 
= require('../controllers/employeeController');
const router = express.Router();

router.use(protect);

router.get('/employees', getEmployees);
router.get('/employees/search', searchQueryRules, runValidation, searchEmployees);
router.post('/employees', upload.single('profile_picture'), createEmployeeRules, runValidation, createEmployee);
router.get('/employees/:eid', eidParamRule, runValidation, getEmployeeById);
router.put('/employees/:eid', upload.single('profile_picture'), eidParamRule, updateEmployeeRules, runValidation, updateEmployee);
router.delete('/employees', eidQueryRule, runValidation, deleteEmployee);

module.exports = router;
