const https = require("https");
const mongoose = require("mongoose");
const Student = require("../models/student.model");
const cloudinary = require("../config/cloudinary");

const cloudinaryAgent = new https.Agent({ family: 4, keepAlive: true });

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const upload_to_cloudinary = async (file_buffer) => {
  return new Promise((resolve, reject) => {
    const upload_stream = cloudinary.uploader.upload_stream({
      folder: "student_profiles",
      resource_type: "image",
      timeout: 120000,
      agent: cloudinaryAgent
    },
    (error, result) => {
      if (error) {
        reject(error);
      } else {
        resolve(result);
      }
    });
    upload_stream.on("error", reject);
    upload_stream.end(file_buffer);
  });
};

const getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find();
    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (err) {
    next(err);
  }
};


const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID format."
      });
    }
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student with id ${id} not found.`
      });
    }
    res.status(200).json({
      success: true,
      data: student
    });
  } catch (err) {
    next(err);
  }
};
const createStudent = async (req, res, next) => {
  let image_data = null;
  try {
    const { name, course, year } = req.body;

    if (req.file) {
      image_data = await upload_to_cloudinary(req.file.buffer);
    }

    const newStudent = await Student.create({
      name,
      course,
      year,
      profile_image: image_data?.secure_url || "",
      image_public_id: image_data?.public_id || ""
    });
    res.status(201).json({
      success: true,
      message: "studentdata created ",
      data: newStudent
    });
  } catch (err) {
    if (image_data?.public_id) {
      await cloudinary.uploader.destroy(image_data.public_id)
        .catch(console.error);
    }
    next(err);
  }
};


const applyStudentUpdate = async (id, updatePayload, file, next, res) => {
  let new_image_data = null;
  try {
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id"
      });
    }

    const existingStudent = await Student.findById(id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: `Student id ${id} not found.`
      });
    }

    if (file) {
      new_image_data = await upload_to_cloudinary(file.buffer);
      updatePayload.profile_image = new_image_data.secure_url;
      updatePayload.image_public_id = new_image_data.public_id;
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (new_image_data && existingStudent.image_public_id) {
      await cloudinary.uploader.destroy(existingStudent.image_public_id)
        .catch(console.error);
    }

    res.status(200).json({
      success: true,
      message: "data updated",
      data: updatedStudent
    });
  } catch (err) {
    if (new_image_data?.public_id) {
      await cloudinary.uploader.destroy(new_image_data.public_id)
        .catch(console.error);
    }
    next(err);
  }
};


const updateStudent = async (req, res, next) => {
  const { name, course, year } = req.body;
  return applyStudentUpdate(req.params.id, { name, course, year }, req.file, next, res);
};


const patchStudent = async (req, res, next) => {
  const { name, course, year } = req.body || {};
  const updatePayload = {};
  if (name !== undefined) updatePayload.name = name;
  if (course !== undefined) updatePayload.course = course;
  if (year !== undefined) updatePayload.year = year;

  if (Object.keys(updatePayload).length === 0 && !req.file) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one field or profile_image to update."
    });
  }

  return applyStudentUpdate(req.params.id, updatePayload, req.file, next, res);
};


const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID format."
      });
    }
    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: `Student id ${id} not found.`
      });
    }
    if (deletedStudent.image_public_id) {
      await cloudinary.uploader.destroy(deletedStudent.image_public_id)
        .catch(console.error);
    }
    res.status(200).json({
      success: true,
      message: "data deleted",
      data: deletedStudent
    });
  } catch (err) {
    next(err);
  }
};


module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent
};
