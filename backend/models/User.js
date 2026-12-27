import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 3,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    avatar: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },

    lastLogin: {
      type: Date,
      default: null,
    },

    preferences: {
      theme: {
        type: String,
        enum: ["light", "dark"],
        default: "dark",
      },

      language: {
        type: String,
        default: "English",
      },
    },
  },

  {
    timestamps: true,
  }
);

// PASSWORD HASHING

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(12);

  this.password = await bcrypt.hash(
    this.password,
    salt
  );
});

// PASSWORD VERIFICATION

userSchema.methods.comparePassword = async function (
  enteredPassword
) {
  return bcrypt.compare(
    enteredPassword,
    this.password
  );
};

// HIDE SENSITIVE INFORMATION

userSchema.set("toJSON", {
  transform: function (doc, result) {
    delete result.password;
    delete result.tokenVersion;
    delete result.__v;

    return result;
  },
});

const User = mongoose.model("User", userSchema);

export default User;