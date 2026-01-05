const express = require('express');
const { ObjectId } = require('mongodb');
const connectDB = require('../db');

const router = express.Router();

/**
 * ➕ Add Student
 */
router.post('/', async(req,res)=>{
  const db = await connectDB();
  const student = {
    ...req.body,
    classes: 0,
    paid: false,
    attendance: [],
    isActive: true,
    createdAt: new Date()
  };

  const result = await db.collection('students').insertOne(student);
  res.json(result);
});

/**
 * 📥 Get Active Students
 */
router.get('/', async(req,res)=>{
  const db = await connectDB();
  const students = await db
    .collection('students')
    .find({ isActive:true })
    .toArray();

  res.json(students);
});

/**
 * 🧾 Get Left Students
 */
router.get('/left', async(req,res)=>{
  const db = await connectDB();
  const students = await db
    .collection('students')
    .find({ isActive:false })
    .toArray();

  res.json(students);
});

/**
 * ✔ Attendance
 */
router.put('/attendance/:id', async(req,res)=>{
  const db = await connectDB();
  const { date, present } = req.body;

  const student = await db.collection('students').findOne({
    _id: new ObjectId(req.params.id)
  });

  student.attendance.push({ date, present });
  const classes = student.attendance.filter(a=>a.present).length;

  await db.collection('students').updateOne(
    { _id:new ObjectId(req.params.id) },
    { $set:{ attendance:student.attendance, classes } }
  );

  res.json({ success:true });
});

/**
 * 💰 Payment
 */
router.put('/payment/:id', async(req,res)=>{
  const db = await connectDB();
  await db.collection('students').updateOne(
    { _id:new ObjectId(req.params.id) },
    { $set:{ paid:req.body.paid } }
  );
  res.json({ success:true });
});

/**
 * 🗑 Soft Delete (Move to left)
 */
router.put('/remove/:id', async(req,res)=>{
  const db = await connectDB();
  await db.collection('students').updateOne(
    { _id:new ObjectId(req.params.id) },
    { $set:{ isActive:false } }
  );
  res.json({ success:true });
});

/**
 * ♻ Reset Month
 */
router.put('/reset', async(req,res)=>{
  const db = await connectDB();
  await db.collection('students').updateMany(
    { isActive:true },
    { $set:{ classes:0, paid:false, attendance:[] } }
  );
  res.json({ success:true });
});

module.exports = router;
