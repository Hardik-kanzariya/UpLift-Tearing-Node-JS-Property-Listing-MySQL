const Joi = require("joi");

/* COMMON VALIDATOR MIDDLEWARE */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        success: false,
        errors: error.details.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        })),
      });
    }
    req.validatedData = value;
    next();
  };
};

/* USER SCHEMAS */
const userSignUpSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(6)
    .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .required()
    .messages({
      "string.pattern.base": "Password must contain at least one letter and one number",
    }),
  role: Joi.string().valid("admin", "owner", "user").default("user"),
});

const userSignInSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(6).required(),
});

/* PROPERTY SCHEMA */
const propertySchema = Joi.object({
  ownerId: Joi.number().integer().positive().required(),
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().min(10).max(1000).required(),
  lat: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
  address: Joi.string().min(5).max(200).required(),
  price: Joi.number().min(0).required(),
  profileImage: Joi.string().required(),
  isActive: Joi.boolean().default(true),
});

const visibilitySchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "number.base": "ID must be a number",
    "any.required": "ID is required",
  }),
  active: Joi.boolean().required(),
});

/* WISHLIST SCHEMA */
const wishlistSchema = Joi.object({
  userId: Joi.number().integer().positive().required(),
  propertyId: Joi.number().integer().positive().required(),
});

/* INQUIRY SCHEMA */
const inquirySchema = Joi.object({
  from: Joi.number().integer().positive().required(),
  to: Joi.number().integer().positive().disallow(Joi.ref("from")).required(),
  propertyId: Joi.number().integer().positive().required(),
  message: Joi.string().min(5).max(1000).required(),
});

/* OTP SCHEMA */
const otpSchema = Joi.object({
  otp: Joi.string().pattern(/^[0-9]{6}$/).required(),
  email: Joi.string().email().required(),
  userId: Joi.number().integer().positive().required(),
  purpose: Joi.string().required(),
});

/* REVIEW SCHEMA */
const reviewValidation = Joi.object({
  propertyId: Joi.number().integer().positive().required().messages({
    "number.base": "Property ID must be a number",
    "any.required": "Property ID is required",
  }),
  rating: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .required()
    .messages({
      "number.base": "Rating must be a number",
      "number.min": "Rating must be at least 1",
      "number.max": "Rating cannot exceed 5",
      "any.required": "Rating is required",
    }),
  comment: Joi.string().min(5).max(500).optional().messages({
    "string.min": "Comment must be at least 5 characters",
    "string.max": "Comment cannot exceed 500 characters",
  }),
  isOwner: Joi.boolean().default(false),
});

module.exports = {
  validate,
  userSignUpSchema,
  userSignInSchema,
  resetPasswordSchema,
  propertySchema,
  wishlistSchema,
  inquirySchema,
  otpSchema,
  visibilitySchema,
  reviewValidation,
};
