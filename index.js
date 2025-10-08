const express = require("express");
const fs = require("fs");
const bodyparser = require("body-parser");
//lisan andmbebaasiga suhtlemise mooduli
const mysql = require("mysql2");
const dateEt = require("./src/dateTimeET");
//lisan andmebaasi juurdepääsu info
const dbinfo = require("../../../vp_config");
const textRef = "public/txt/vanasonad.txt";
//loome rakenduse, mis käivitab express raamistiku
const app = express();
//määran lehtede renderdaja (view engine)
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyparser.urlencoded({extended: false}));

//loome andmebaasi ühenduse
const conn = mysql.createConnection({
    host: dbinfo.configData.host,
    user: dbinfo.configData.user,
    password: dbinfo.configData.passWord,
    database: dbinfo.configData.dataBase
});

app.get("/", (req, res)=>{
	res.render("index");
});

app.get("/timenow", (req, res)=>{
	res.render("timenow", {wd: dateEt.weekDay(), date: dateEt.longDate()});
});

app.get("/vanasonad", (req, res)=>{
	fs.readFile(textRef, "utf8", (err, data)=>{
		if(err){
			res.render("genericlist", {h2: "Vanasõnad", listData: ["Vabandame, ühtki vanasõna ei leitud!"]});
		}
		else {
			res.render("genericlist", {h2: "Vanasõnad", listData: data.split(";")});
		}
	});
});

app.get("/regvisit", (req, res)=>{
	res.render("regvisit");
});

app.post("/regvisit", (req, res)=>{
    const firstName = req.body.firstNameInput;
    const lastName = req.body.lastNameInput;
    const now = new Date();
    const kuud = ["jaanuar", "veebruar", "märts", "aprill", "mai", "juuni", "juuli", "august", "september", "oktoober", "november", "detsember"];
    const paev = now.getDate();
    const kuu = kuud[now.getMonth()];
    const aasta = now.getFullYear();
    const tunnid = now.getHours().toString().padStart(2, "0");
    const minutid = now.getMinutes().toString().padStart(2, "0");
    const aeg = `${paev}. ${kuu} ${aasta} kell ${tunnid}:${minutid}`;
    const logirida = `${firstName} ${lastName}, ${aeg}\n`;

    fs.appendFile("public/txt/visitlog.txt", logirida, (err)=>{
        if(err){
            throw(err);
        } else {
            res.render("visitregistered", { firstName, lastName });
        }
    });
});

app.get("/visitlog", (req, res)=>{
    fs.readFile("public/txt/visitlog.txt", "utf8", (err, data)=>{
        let listData = [];
        if(!err && data){
            listData = data.trim().split("\n");
        }
        res.render("genericlist", { h2: "Külastuste logi", listData });
    });
});

app.get("/eestifilm", (req, res)=>{
	res.render("eestifilm");
});

app.get("/eestifilm/filmiinimesed", (req, res)=>{
	const sqlReq = "SELECT * FROM person";
    conn.execute(sqlReq, (err, sqlRes)=>{
        if(err){
            console.log(err);
            res.render("filmiinimesed", {personList: []});
        }
        else {
            console.log(sqlRes);
            res.render("filmiinimesed", {personList: sqlRes});
        }
    });
});

app.get("/eestifilm/filmiinimesed_add", (req, res)=>{
	res.render("filmiinimesed_add", {notice: "Ootan kuni midagi kirjutad!"});
});

app.post("/eestifilm/filmiinimesed_add", (req, res)=>{
	console.log(req.body);
	//kontrollime, kas andmed on ikka olemas
	if(!req.body.firstNameInput || !req.body.lastNameInput || !req.body.bornInput || req.body.bornInput > new Date()){
		res.render("filmiinimesed_add", {notice: "Andmed on vigased!"});
	}
	else {
		let deceasedDate = null;
		if(req.body.deceasedInput != ""){
			deceasedDate = req.body.deceasedInput;
		}
		let sqlReq = "INSERT INTO person (first_name, last_name, born, deceased) VALUES (?,?,?,?)";
		conn.execute(sqlReq, [req.body.firstNameInput, req.body.lastNameInput, req.body.bornInput, deceasedDate], (err, sqlRes)=>{
			if(err){
				console.log(err);
				res.render("filmiinimesed_add", {notice: "Tekkis tehniline viga: " + err});
			}
			else {
				res.render("filmiinimesed_add", {notice: "Andmed edukalt salvestatud!"});
			}
		});
	}
	//res.render("filmiinimesed_add");
});

app.get("/eestifilm/filmipositsioonid_add", (req, res)=>{
	res.render("filmipositsioonid_add", {notice: "Ootan kuni midagi kirjutad!"});
});

app.post("/eestifilm/filmipositsioonid_add", (req, res)=>{
	console.log(req.body);
	//kontrollime, kas andmed on ikka olemas
	if(!req.body.positsioonInput || !req.body.descriptionInput){
		res.render("filmipositsioonid_add", {notice: "Andmed on vigased!"});
	}
	else {
		let sqlReq = "INSERT INTO `position` (`position_name`, `description`) VALUES (?, ?)";
		conn.execute(sqlReq, [req.body.positsioonInput, req.body.descriptionInput], (err, sqlRes)=>{
			if(err){
				console.log(err);
				res.render("filmipositsioonid_add", {notice: "Tekkis tehniline viga: " + err});
			}
			else {
				res.render("filmipositsioonid_add", {notice: "Andmed edukalt salvestatud!"});
			}
		});
	}
});

app.listen(5328);