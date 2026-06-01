import Joi from "joi";

const passwordRule = Joi.string()
  .min(8)
  .max(16)
  .pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
  .required()
  .messages({
    "string.pattern.base": "Password must have at least one uppercase letter and one special character",
  });

export const registerSchema = Joi.object({
  name: Joi.string().min(20).max(60).required(),
  email: Joi.string().email().required(),
  address: Joi.string().max(400).required(),
  password: passwordRule,
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: passwordRule,
});
