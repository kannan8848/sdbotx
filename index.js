const serverless = require("serverless-http");
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));


const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: {
    rejectUnauthorized: false
  }
});


console.log("ENV CHECK:", process.env.DB_HOST, process.env.DB_USER, process.env.DB_NAME);


const queryMap = [
  { match:["hai","hello","hey","heyy","hy"], label:"Hey amigo Iam your SD BotX🤖, Please ask about the college, course, fees...etc questions 😊" },
  { match:["address","contact","website"], sql:"SELECT adress, cont_det, coll_web FROM genqstm", format:r=>`${r.adress} || ${r.cont_det} -> Web ${r.coll_web}`, label:"Address and Contact" },
  { match:["discipline"], sql:"SELECT discipline FROM genqstm", format:r=>r.discipline, label:"College Discipline" },
  { match:["working days","days","day","open days"], sql:"SELECT work_days FROM genqstm", format:r=>r.work_days, label:"College Working Days" },
  { match:["about","about college"], sql:"SELECT abt_coll, coll_rank FROM coll_det", format:r=>`${r.abt_coll}: #Last Ranklist -> ${r.coll_rank}`, label:"About College" },
  { match:["rank","ranks"], sql:"SELECT coll_rank FROM coll_det", format:r=>`#->${r.coll_rank}`, label:"College Rank Holders" },
  { match:["facilities"], sql:"SELECT camp_faci FROM coll_det", format:r=>r.camp_faci, label:"Campus Facilities" },
  { match:["admission"], sql:"SELECT adm_pro FROM ad_aca", format:r=>`# ${r.adm_pro}`, label:"Admission Procedure" },
  { match:["calendar"], sql:"SELECT aca_cal FROM ad_aca", format:r=>`# ${r.aca_cal}`, label:"Academic Calendar" },
  { match:["exam","time table"], sql:"SELECT exam_time FROM ad_aca", format:r=>`# ${r.exam_time}`, label:"Exam Time Table" },
  { match:["eligibility"], sql:"SELECT eligibility FROM eligible", format:r=>r.eligibility, label:"Eligibility for Admission" },
  { match:["start","date"], sql:"SELECT startdate FROM eligible", format:r=>r.startdate, label:"College Class Start Dates" },
  { match:["lateral"], sql:"SELECT lateral_entry FROM eligible", format:r=>r.lateral_entry, label:"Lateral Entry Information" },
  { match:["events","programs"], sql:"SELECT events FROM events", format:r=>r.events, label:"College Events / Programs" },
  { match:["placement","job"], sql:"SELECT placement FROM placement", format:r=>r.placement, label:"Placement Information" },
  { match:["internship","internships"], sql:"SELECT internship FROM placement", format:r=>r.internship, label:"Internships" },
  { match:["recruits","companies"], sql:"SELECT recruit FROM placement", format:r=>r.recruit, label:"Recruiting Companies" },
  { match:["resume","aptitude"], sql:"SELECT resume FROM placement", format:r=>r.resume, label:"Resume / Aptitude Info" },
  { match:["library"], sql:"SELECT library FROM camp_faci", format:r=>r.library, label:"Library Info" },
  { match:["hostel"], sql:"SELECT hostel FROM camp_faci", format:r=>r.hostel, label:"Hostel Info" },
  { match:["canteen"], sql:"SELECT canteen FROM camp_faci", format:r=>r.canteen, label:"Canteen Info" },
  { match:["sports","gym"], sql:"SELECT sports FROM camp_faci", format:r=>r.sports, label:"Sports Info" },
  { match:["department","faculty","departments"], sql:"SELECT department,faculty FROM department", format:r=>`${r.department} : ${r.faculty}`, label:"Department and Faculty Info" },
  { match:["pgcourses"], sql:"SELECT course_name, year1, year2 FROM pgcourses", format:r=>`#${r.course_name}: Year1 ₹${r.year1}: Year2 ₹${r.year2}`, label:"PG Course and Fee Structure" },
  { match:["addon","add on","add on course"], sql:"SELECT course_name, year1, year2, add_on_course, duration FROM add_on", format:r=>`#${r.course_name}: Year1 ₹${r.year1}: Year2 ₹${r.year2}: Add on -> ${r.add_on_course} Duration -> ${r.duration}`, label:"Add-on Courses" },
  { match:["courses","ugcourses","fee","fees"], sql:"SELECT course_name, year1, year2, year3, duration FROM courses", format:r=>`#${r.course_name}: Y1 ₹${r.year1}: Y2 ₹${r.year2}: Y3 ₹${r.year3}: Duration -> ${r.duration}`, label:"UG Courses & Fees" }
];


app.post("/api/chat", (req, res) => {
  const question = req.body.question?.toLowerCase() || "";

  const match = queryMap.find(q =>
    q.match.some(keyword => question.includes(keyword))
  );

  if (match) {
    db.query(match.sql, (err, result) => {
      if (err) {
        console.error("DB Error:", err);
        return res.status(500).json({ answer: `Server error: ${err.code || "Unknown error"}` });
      }
      const response = result.map(match.format).join(", ");
      res.json({ answer: `${match.label}: ${response}` });
    });
  } else {
    res.json({
      answer: "Sorry, I didn’t understand that 😅. Please ask about courses, fees, or college info."
    });
  }
});


module.exports.handler = serverless(app);

