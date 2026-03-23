import express from "express";
import bodyParser from "body-parser";
import PG from "pg";


const app = express();
const port = 3001;
const db = new PG.Client({
  user: "postgres",
  host: "localhost",
  database: "world",
  password: "14114060",
  port: 5432
})
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
const countriesArray = []


app.get("/", async (req, res) => {
  const data = await db.query("select *from visited_countries")
  data.rows.forEach(element => {
    countriesArray.push(element.country_code)

  });
  res.render("index.ejs", { countries: countriesArray, total: countriesArray.length })


});

app.post("/add", async (req, res) => {
  let userInput = req.body.country.trim();
  userInput = userInput.charAt(0).toUpperCase() + userInput.slice(1).toLowerCase()

  try {
    const countryToMatch = await db.query("select country_code from countries where country_name like $1", ['%' + userInput + '%'])

    try {
      await db.query(
        "insert into visited_countries(country_code) values($1)",
        [countryToMatch.rows[0].country_code]);
      console.log("Country added to visited country table");

    } catch (error) {
      console.log("Duplicate value in table");
      return res.render("index.ejs", {
        countries: countriesArray,
        total: countriesArray.length,
        error: "Country already visited",
      });
    }
    res.redirect("/")
  } catch (error) {
    console.log(error);

    res.render("index.ejs", {
      countries: countriesArray,
      total: countriesArray.length,
      error: "Country name does not exist, try again.",
    });
    console.log("Error retrieving data from database");

  }


  // /add post request end from below
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);

})
