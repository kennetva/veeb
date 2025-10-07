const express = require("express");
const fs = require("fs");
const bodyparser = require("body-parser");
const dateEt = require("./src/dateTimeET");
const textRef = "public/txt/vanasonad.txt";
//loome rakenduse, mis käivitab express raamistiku
const app = express();
//määran lehtede renderdaja (view engine)
app.set("view engine", "ejs");
//muudame public kataloogi veebiserverile kättesaadavaks
app.use(express.static("public"));
//asun päringut parsima. Parameeter lõpus on false, kui ainyult tekst ja true, kui muud infot ka
app.use(bodyparser.urlencoded({extended: false}));

app.get("/", (req, res)=>{
	//res.send("Express.js rakendus läkski käima!");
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

app.listen(5328);