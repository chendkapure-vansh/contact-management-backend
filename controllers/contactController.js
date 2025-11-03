// To avoid multiple try catch use express async handler -> pass directly to error handler if exception occur -> only wrap the function in asyncHandler

const asyncHandler = require("express-async-handler");

const Contact = require("../models/contactModal");

// @desc Get all contacts
// @route GET / api/contacts
// @access private
const getContacts = asyncHandler(async (req, res) => {
  // res.send("Get all contacts");
  // res.status(200).json({message:"Get all contacts"});

  const contacts = await Contact.find({user_id : req.user.id});
  res.status(200).json(contacts);
});


// @desc Create New contacts
// @route POST / api/contacts
// @access private
const createContact = asyncHandler(async (req, res) => {
  console.log("The request for create contact : ", req.body);
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    res.status(400);
    throw new Error("All fields are mandatory");
  }

  const contact = await Contact.create({
    name,
    email,
    phone,
    user_id : req.user.id,
  });

  res.status(201).json(contact);
});

// @desc Get contact
// @route POST / api/contacts/:id
// @access private
const getContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }
  res.status(200).json(contact);
});

//@desc Update Contact
//@route PUT/api/contacts/:id
//@access private
const updateContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User don't have premission to updates other user contacts")
  }

  const updatedContact = await Contact.findByIdAndUpdate(
    req.params.id,
    req.body,
    {new : true},
  )

  res.status(200).json(updatedContact);
});

//@desc Delete contac
//@route DELETE/api/contacts/:id
//@access private
const deleteContact = asyncHandler(async (req, res) => {

  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User don't have premission to updates other user contacts")
  }



 await Contact.findByIdAndDelete(req.params.id);


  res.status(201).json(contact);
});

module.exports = {
  getContacts,
  createContact,
  getContact,
  deleteContact,
  updateContact,
};
