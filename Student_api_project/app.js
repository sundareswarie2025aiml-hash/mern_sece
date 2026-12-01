/*console.log('Start');
setTimeout(()=>{
    console.log("Hello");
}, 5000)

setTimeout(()=>{
    console.log("Hello2");
},0)

//promise is the priority
Promise.resolve().then(()=>{
    console.log("Calling Promise");
})
 /*setInterval(()=>{
    console.log("Hey");
 },10000)*/

 

//console.log('End');

//pushed to callstack ->pop()
// microtask queue is promise
//Macrotask queue is setTimeout, callback,setInterval
//pushed to callstack ->pop()

//callstack ->Microtask ->Macrotask

/*const os = require('os')
//console.log(os);
console.log(os.freemem());
console.log(os.hostname());
console.log(os.arch());
console.log(os.platform());

const fs = require('fs');
fs.writeFile('Data.txt', 'Node js Content', (err) => {
    if (err) throw err;
    console.log("File is Created!!");

    fs.appendFile('Data.txt', "\n Adding Express js", (err) => {
        if (err) throw err;
        console.log("Data Updated");

        fs.readFile('Data.txt', 'utf-8', (err, data) => {
            //if (err) throw err;
            //console.log(data);

            fs.unlink('Data.txt',()=>{
                console.log("File Deleted!!!");
            });
        });
    });
});

const http = require('http');
const path = require('path');
const PORT = 3000;

/**
 * Reads an HTML file from the project directory and sends it as an HTTP response.
 */
/*function serveHtmlPage(res, fileName) {
    const filePath = path.join(__dirname, fileName);
    fs.readFile(filePath, 'utf-8', (err, data) => {
        if (err) {
            res.writeHead(500, { 'content-type': 'text/plain' });
            res.end('Internal Server Error');
            return;
        }
        res.writeHead(200, { 'content-type': 'text/html' });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    if (req.url === '/home') {
        serveHtmlPage(res, 'home.html');

    } else if (req.url === '/contact') {
        serveHtmlPage(res, 'contact.html');

    } else if (req.url === '/products') {
        res.writeHead(200,{'content-type':'application/json'})
        const products = [
            {
                prod_id: 100,
                prod_name: "bracelet"
            },
            {
                prod_id: 101,
                prod_name: "laptop"
            }
        ];

        res.end(JSON.stringify(products))
    }
     else {
        res.writeHead(404,{'content-type':'text/HTML'})
        res.end("<h1>404 Error page</h1>");
    }

   /* res.end("The node js server is running")
    console.log("Hello World");
    console.log("sundari js");*/

//})

//server.listen(PORT,()=>{
    //console.log(`Server running on http://localhost:${PORT}`);
//})*/

const express = require('express');
const path = require('path');
const PORT = 4000;

const server = express();

const products = [
    {
        prod_id: 100,
        prod_name: "bracelet"
    },
    {
        prod_id: 101,
        prod_name: "laptop"
    }
];

server.get('/', (req, res) => {
    res.redirect('/home');
});

server.get('/home', (req, res) => {
    res.status(200).sendFile(path.join(__dirname, 'home.html'));
});

server.get('/products', (req, res) => {
    res.status(200).json(products);
});

server.get('/contact', (req, res) => {
    res.status(200).sendFile(path.join(__dirname, 'contact.html'));
});

server.use((req, res) => {
    res.status(404).send("<h1>404 Error page</h1>");
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}/`);
});




