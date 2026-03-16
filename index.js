require("dotenv").config();
const express = require("express");

const cors = require("cors");
const app = express();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const port = process.env.PORT || 5000;

const admin = require("firebase-admin");
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);
app.use(express.json());

const serviceAccount = require("./remote-earn-firebase-adminsdk-.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://${process.env.db_username}:${process.env.db_pass}@cluster0.kpqz2hg.mongodb.net/?appName=Cluster0`;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    
    
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
    const db=client.db("Microjobs")
    const tasks=db.collection("tasks")
    const users=db.collection("users")
    const orders=db.collection("orders")
      const submission=db.collection("submission")
     const userPreferences = db.collection('userPreferences');
      const withdraw=db.collection("withdraw")
      
 const { ObjectId } = require('mongodb');

 const verifyFBToken = async (req, res, next) => {
  const authHeaders = req.headers.authorization; 

  if (!authHeaders || !authHeaders.startsWith('Bearer ')) {
    return res.status(401).send({ message: 'Unauthorized access' });
  }

  const token = authHeaders.split(' ')[1];

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.decoded = decoded; 
    next();
  } catch (error) {
    console.error("Token Verification Failed:", error);
    return res.status(403).send({ message: 'Forbidden access' });
  }
};


 const verifyAdmin = async (req, res, next) => {
  const email = req.decoded?.email; 

  if (!email) {
    return res.status(401).send({ message: 'Unauthorized access' });
  }

  const user = await users.findOne({ email }); 

  if (!user || user.role !== 'Admin') {
    return res.status(403).send({ message: 'Forbidden: Admins only' });
  }

  next(); 
};

const verifyBuyer = async (req, res, next) => {
  const email = req.decoded?.email;

  if (!email) {
    return res.status(401).send({ message: 'Unauthorized access' });
  }

  const user = await users.findOne({ email });

  if (!user || user.role !== 'Buyer') {
    return res.status(403).send({ message: 'Forbidden: Buyers only' });
  }

  next();
};
const verifyWorker = async (req, res, next) => {
  const email = req.decoded?.email;

  if (!email) {
    return res.status(401).send({ message: 'Unauthorized access' });
  }

  const user = await users.findOne({ email });

  if (!user || user.role !== 'Worker') {
    return res.status(403).send({ message: 'Forbidden: Workers only' });
  }

  next();
};

app.get('/tasks1',verifyFBToken,verifyBuyer, async (req, res) => {
  const useremail = req.query.email;
 const id = req.query.id;
  if (id) {
    query = { _id: new ObjectId(id) };
  } 
  else if (useremail) {
    query = { user_email: useremail };
  }

  try {
    
     if (id) {
      const result = await tasks.findOne(query); 
      res.send(result);
    } else {
      const result = await tasks.find(query).toArray();
      res.send(result);
    }
    
  } catch (err) {
    res.status(500).send({ message: 'Error fetching tasks', error: err.message });
  }
});


app.get('/tasks2',verifyFBToken,verifyWorker, async (req, res) => {
  
  const id = req.query.id;

 

  if (id) {
    query = { _id: new ObjectId(id) };
  }

  try {
    if (id) {
      const result = await tasks.findOne(query); 
      res.send(result);
    } 
    else
    {
      const result = await tasks.find().toArray(); 
      res.send(result);
    }
  } catch (err) {
    res.status(500).send({ message: 'Error fetching tasks', error: err.message });
  }
});
app.get('/tasks', async (req, res) => {
  const useremail = req.query.email;
  const status = req.query.status;
  const id = req.query.id;

  let query = {};

  if (id) {
    query = { _id: new ObjectId(id) };
  } else if (useremail && status) {
    query = { user_email: useremail, status: status };
  } else if (useremail) {
    query = { user_email: useremail };
  }

  try {
    if (id) {
      const result = await tasks.findOne(query); 
      res.send(result);
    } else {
      const result = await tasks.find(query).toArray();
      res.send(result);
    }
  } catch (err) {
    res.status(500).send({ message: 'Error fetching tasks', error: err.message });
  }
});

 
app.put("/tasks",verifyFBToken,verifyBuyer,async(req,res)=>{
  const id=req.query.id;
 const updatetask=req.body;
 const filter={_id:new ObjectId(id)}
 const updatedoc={
  $set:{...updatetask}
 }
 
 const result=await tasks.updateOne(filter,updatedoc)
 res.send(result)
  
})
    

  app.post('/tasks',verifyFBToken,verifyBuyer,async(req,res)=>{
    const fetched=req.body;
    const result=await tasks.insertOne(fetched);
    res.send(result)

  })
 
 app.delete('/tasks1',verifyFBToken,verifyBuyer,async(req,res)=>{
  const fetched=req.query.id
  const result=await tasks.deleteOne({_id:new ObjectId(fetched)})
  res.send(result)
 })
 app.delete('/tasks',verifyFBToken,verifyAdmin,async(req,res)=>{
  const fetched=req.query.id
  const result=await tasks.deleteOne({_id:new ObjectId(fetched)})
  res.send(result)
 })
//task 
app.get('/workers',async(req,res)=>{
  const result=await users.find({role:'Worker'}).sort({coin:-1}).limit(6).toArray();
  res.send(result)
})


  
  app.get('/users',async(req,res)=>{
   const fetched=req.query.email;
   const role=req.query.role;
    if(fetched)
    {
    
      const query=await users.findOne({email:fetched})
      res.send(query)}
      else if(role)
      {
        const query=await users.find({role:role}).toArray()
      res.send(query)
      }
      
  })
  app.get('/users3',verifyFBToken,verifyAdmin,async(req,res)=>{
   const fetched=req.query.email;
   const role=req.query.role;
    if(fetched)
    {
    
      const query=await users.findOne({email:fetched})
      res.send(query)}
      else if(role)
      {
         const query=await users.find({role:role}).toArray()
       
      res.send(query)
      }
      else
      {
         const query=await users.find().toArray()
         res.send(query)
      }
      
  })

  app.post('/users',async(req,res)=>{
    const fetched=req.body;
    const result=await users.insertOne(fetched)
    res.send(result)
  })
app.delete('/users',verifyFBToken,verifyAdmin,async(req,res)=>{
  const fetched=req.query.id;
  const query={_id:new ObjectId(fetched)}
  const result=await users.deleteOne(query)
  res.send(result)
})


app.patch('/users1',verifyFBToken,verifyBuyer, async (req, res) => {
  
  
  const { email, addcoin } = req.body;

  try {
   
   

    
    if (email && addcoin !== undefined) {
      const updateDoc = { $inc: { coin: parseInt(addcoin) } };

      const result = await users.updateOne({ email: email }, updateDoc);
      return res.send({ success: true, message: 'Coin updated', result });
    }

    res.status(400).send({ success: false, message: 'Invalid request body or query parameters' });

  } catch (error) {
    console.error("PATCH /users error:", error.message);
    res.status(500).send({ success: false, message: 'Server error', error: error.message });
  }
});
app.patch('/users',verifyFBToken,verifyAdmin, async (req, res) => {
  
  const { id } = req.query;
  const { email, addcoin, role } = req.body;

  try {
   
    if (id && role) {
      const query = { _id: new ObjectId(id) };
      const updateDoc = { $set: { role: role } };

      const result = await users.updateOne(query, updateDoc);
      return res.send({ success: true, message: 'Role updated', result });
    }

    
    if (email && addcoin !== undefined) {
      const updateDoc = { $inc: { coin: parseInt(addcoin) } };

      const result = await users.updateOne({ email: email }, updateDoc);
      return res.send({ success: true, message: 'Coin updated', result });
    }

    
    res.status(400).send({ success: false, message: 'Invalid request body or query parameters' });

  } catch (error) {
    console.error("PATCH /users error:", error.message);
    res.status(500).send({ success: false, message: 'Server error', error: error.message });
  }
});



  app.post('/create-payment-intent',verifyFBToken,verifyBuyer,async(req,res)=>{
    const {price,coins}=req.body;
    const totalprice=price*100;
  

    const paymentIntent = await stripe.paymentIntents.create({
      amount:totalprice, 
      currency:'usd',
      
      automatic_payment_methods: {
    enabled: true
  }, 

  
    });
    

    res.send({clientSecret:paymentIntent.client_secret})
  })
   app.post('/orders',verifyFBToken,verifyBuyer,async(req,res)=>{
    const fetched=req.body;
    const result=await orders.insertOne(fetched)
    res.send(result)
  })

  app.get('/orders1',verifyFBToken,verifyBuyer,async(req,res)=>{
    const fetched=req.query.email
     const query=(fetched)?{user_email:fetched}:{}
    const result=await orders.find(query).toArray()
    res.send(result)
  })
  app.get('/orders',async(req,res)=>{
    const fetched=req.query.email
     const query=(fetched)?{user_email:fetched}:{}
    const result=await orders.find(query).toArray()
    res.send(result)
  })
 
 app.get('/total-required-workers',verifyFBToken,verifyBuyer, async (req, res) => {
  
  const usermail = req.query.email;
 
  const result = await tasks.aggregate([
    { $match: { user_email: usermail } },
    {
      $group: {
        _id: null,
        totalRequiredWorkers: { $sum: "$required_workers" } 
      }
    }
  ]).toArray();

  const total = result[0]?.totalRequiredWorkers || 0;
  res.send({ totalRequiredWorkers: total });
});

app.get('/total-payment',verifyFBToken,verifyBuyer, async (req, res) => {
  const email = req.query.email;

  if (!email) {
    return res.status(400).send({ error: 'Email is required' });
  }

  try {
    const result = await orders.aggregate([
      { $match: { user_email: email } },
      {
        $group: {
          _id: null,
          totalPayment: { $sum: "$price" }
        }
      }
    ]).toArray();

    const total = result[0]?.totalPayment || 0;
    res.send({ totalPayment: total });
  } catch (err) {
    res.status(500).send({ message: 'Failed to calculate total payment', error: err.message });
  }
});
app.post('/submission',verifyFBToken,verifyWorker,async(req,res)=>{
  const fetched=req.body;
  const result=await submission.insertOne(fetched)
  res.send(result)
})

app.get('/submission1',verifyFBToken,verifyBuyer,async(req,res)=>{
  const buyermail=req.query.email
 const status=req.query.status;
    
  if(buyermail&&status)
  {
const result=await submission.find({
Buyer_email:buyermail,status:status}).toArray()
res.send(result)
  }

})

app.get('/submission2',verifyFBToken,verifyWorker,async(req,res)=>{
  
  const buyermail=req.query.buyermail
  const fetched=req.query.email;
  const status=req.query.status;
    const id=req.query.id;
     const email=req.query.workermail;
  if(fetched&&status)
  {
const result=await submission.find({
Buyer_email:fetched,status:status}).toArray()
res.send(result)
  }
else  if(fetched)
 {
  const result=await submission.find({
worker_email:fetched}).toArray()
res.send(result)
 }else  if(email&&status)
 {
  const result=await submission.find({
worker_email:email,status:status}).toArray()
res.send(result)
 }else if(buyermail)
 {
  const result=await submission.find({Buyer_email:buyermail}).toArray();
  res.send(result)
 }
 else{
   const result=await submission.find().toArray()
   res.send(result)
 }
  
})
app.get('/submission',async(req,res)=>{
  const buyermail=req.query.buyermail
  const fetched=req.query.email;
  const status=req.query.status;
    const id=req.query.id;
     const email=req.query.workermail;
  if(fetched&&status)
  {
const result=await submission.find({
Buyer_email:fetched,status:status}).toArray()
res.send(result)
  }
else  if(fetched)
 {
  const result=await submission.find({
worker_email:fetched}).toArray()
res.send(result)
 }else  if(email&&status)
 {
  const result=await submission.find({
worker_email:email,status:status}).toArray()
res.send(result)
 }else if(buyermail)
 {
  const result=await submission.find({Buyer_email:buyermail}).toArray();
  res.send(result)
 }
 else{
   const result=await submission.find().toArray()
   res.send(result)
 }
  
  
})

app.patch('/submission1',verifyFBToken,verifyBuyer, async (req, res) => {
  const { id, status } = req.query;
  const { email, coin, task_id } = req.body;

  if (!id || !status) {
    return res.status(400).send({ message: 'Missing submission ID or status' });
  }

  try {
    const filter = { _id: new ObjectId(id) };
     
    // Handle Approve
    if (status === 'approve') {
     
      if (!email || !coin) {
        return res.status(400).send({ message: 'Missing email or coin amount for approval' });
      }

      const updateSubmission = await submission.updateOne(filter, {
        $set: { status: 'approve' }
      });

      const updateUser = await users.updateOne(
        { email: email },
        { $inc: { coin: parseInt(coin) } }
      );

      return res.send({
        success: true,
        message: 'Submission approved and coins awarded',
        updateSubmission,
        updateUser
      });
    }

    // Handle Reject
    if (status === 'rejected') {
      if (!task_id) {
        return res.status(400).send({ message: 'Missing task_id for rejection' });
      }

      const updateSubmission = await submission.updateOne(filter, {
        $set: { status: 'rejected' }
      });

      const updateTask = await tasks.updateOne(
        { _id: new ObjectId(task_id) },
        { $inc: { required_workers: 1 } }
      );

      return res.send({
        success: true,
        message: 'Submission rejected and task updated',
        updateSubmission,
        updateTask
      });
    }

    return res.status(400).send({ message: 'Invalid status value' });

  } catch (err) {
    console.error(err);
    res.status(500).send({ message: 'Server Error', error: err.message });
  }
});


app.patch('/submission', async (req, res) => {
  const { id, status } = req.query;
  const { email, coin, task_id } = req.body;

  if (!id || !status) {
    return res.status(400).send({ message: 'Missing submission ID or status' });
  }

  try {
    const filter = { _id: new ObjectId(id) };
     
    
    if (status === 'approve') {
     
      if (!email || !coin) {
        return res.status(400).send({ message: 'Missing email or coin amount for approval' });
      }

      const updateSubmission = await submission.updateOne(filter, {
        $set: { status: 'approve' }
      });

      const updateUser = await users.updateOne(
        { email: email },
        { $inc: { coin: parseInt(coin) } }
      );

      return res.send({
        success: true,
        message: 'Submission approved and coins awarded',
        updateSubmission,
        updateUser
      });
    }

    // Handle Reject
    if (status === 'rejected') {
      if (!task_id) {
        return res.status(400).send({ message: 'Missing task_id for rejection' });
      }

      const updateSubmission = await submission.updateOne(filter, {
        $set: { status: 'rejected' }
      });

      const updateTask = await tasks.updateOne(
        { _id: new ObjectId(task_id) },
        { $inc: { required_workers: 1 } }
      );

      return res.send({
        success: true,
        message: 'Submission rejected and task updated',
        updateSubmission,
        updateTask
      });
    }

    return res.status(400).send({ message: 'Invalid status value' });

  } catch (err) {
    console.error(err);
    res.status(500).send({ message: 'Server Error', error: err.message });
  }
});

app.get('/total-payed',verifyFBToken,verifyWorker,async(req,res)=>{
  const email=req.query.email;
  const result=await submission.aggregate([
    {$match:{worker_email:email,status:'approve'}},
    {
      $group: {
          _id: null,
          totalPayed: { $sum: "$payable_amount" }
        }
    }
  ]).toArray()
 
    const total = result[0]?.totalPayed || 0;
    res.send({ totalPayed: total });
})

app.post('/user-preference',verifyFBToken,verifyWorker, async (req, res) => {
  const { email, itemsPerPage } = req.body;
  const result = await userPreferences.updateOne(
    { email },
    { $set: { itemsPerPage } },
    { upsert: true }
  );
  res.send(result);
});

// Get user preference
app.get('/user-preference',verifyFBToken,verifyWorker, async (req, res) => {
  const email = req.query.email;
  const result = await userPreferences.findOne({ email });
  res.send(result || {});
});

app.post('/withdraw',verifyFBToken,verifyWorker,async(req,res)=>{
  const query=req.body;
 const result=await withdraw.insertOne(query);
 res.send(result)
})

app.get('/withdraw',async(req,res)=>{
  const email=req.query.email;
  if(email)
  {
    const result=await withdraw.find({worker_email:email,status:"approved"}).toArray();
    res.send(result)
  }
  else{
    const result=await withdraw.find({status:"pending"}).toArray()
  res.send(result)
  }
  
})

app.patch('/withdraw',verifyFBToken,verifyAdmin, async (req, res) => {
  const id = req.query.id;
  if (!id) {
    return res.status(400).send({ message: 'Missing id parameter' });
  }

  try {
    const updateSubmission = await withdraw.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'approved' } }
    );

    if (updateSubmission.modifiedCount === 0) {
      return res.status(404).send({ message: 'Withdraw entry not found or already approved' });
    }

    res.send({ success: true, message: 'Withdraw status updated to approved', updateSubmission });
  } catch (error) {
    console.error("Error in PATCH /withdraw:", error);
    res.status(500).send({ message: 'Server error', error: error.message });
  }
});

app.get('/totalcoins',verifyFBToken,verifyAdmin,async(req,res)=>{
  const result=await users.aggregate([
    
      {
        $group:{
          _id:null,
          tcoins:{$sum:"$coin"}
        }
      }
    
  ]).toArray()
  const result1=result[0]?.tcoins||0

  res.send(result1)
})
app.get('/totaldollars',verifyFBToken,verifyAdmin,async(req,res)=>{
  const result=await orders.aggregate([
    {
      $group:{
        _id:null,
        totaldollars:{$sum:"$price"}
      }
    }
  ]).toArray();
  const result1=result[0]?.totaldollars||0;
 // console.log(result1)
  res.send(result1)
})
app.get('/categories',async(req,res)=>{
  
  const result=await tasks.aggregate([
    {
      $group:{
        _id:'$category',
        total_workers:{$sum:'$required_workers'}
      }
    },
    {
      $sort:{total_workers:-1}
    }
  ]).toArray();
  res.send(result)
})
app.get('/tasks3',async(req,res)=>{
  const result=await tasks.find().limit(3).toArray();
  res.send(result)
})
  } finally {
   
   
  }
 
}
run().catch(console.dir);
app.listen(port,()=>{
console.log("connected")
})