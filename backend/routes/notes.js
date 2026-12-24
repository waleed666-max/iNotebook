const express = require('express');
const router = express.Router();
var fetchuser = require('../middleware/fetchuser');
const Notes = require('../models/Notes');
const { body, validationResult } = require('express-validator');


// ROUTE 1: Get All the notes using : GET "/api/notes/fetchallnotes". Login required
router.get('/fetchallnotes', fetchuser, async (req, res) => {
    try {
        const notes = await Notes.find({ user: req.user.id }).sort({ isPinned: -1, updatedAt: -1, date: -1 });
        res.json(notes);
    } catch (error) {
        console.log(error);
        res.status(500).send("Internal server error");
    }
});

// ROUTE 2: Add a new Note using : POST "/api/notes/addnote". Login required
router.post('/addnote', fetchuser, [
    body('title', 'Enter a valid title').isLength({ min: 3 }),
    body('description', 'description must be at least 5 characters').isLength({ min: 5 }),
], async (req, res) => {
    try {
        const { title, description, tag, color, isPinned, reminderAt, reminderTone } = req.body;

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const note = new Notes({
            title,
            description,
            tag: tag && tag.trim() ? tag.trim() : "General",
            color: color || "default",
            isPinned: Boolean(isPinned),
            reminderAt: reminderAt ? new Date(reminderAt) : null,
            reminderTone: reminderTone || "chime",
            reminderFired: false,
            user: req.user.id
        });
        const savedNotes = await note.save();
        res.json(savedNotes);
    } catch (error) {
        console.log(error);
        res.status(500).send("Internal server error");
    }
});

// ROUTE 3: Update an existing Note using : PUT "/api/notes/updatenote/:id". Login required
router.put('/updatenote/:id', fetchuser, async (req, res) => {
    try {
        const { title, description, tag, color, isPinned, reminderAt, reminderTone, reminderFired } = req.body;
        const newNote = {};
        if (title !== undefined) newNote.title = title;
        if (description !== undefined) newNote.description = description;
        if (tag !== undefined) newNote.tag = tag && tag.trim() ? tag.trim() : "General";
        if (color !== undefined) newNote.color = color;
        if (isPinned !== undefined) newNote.isPinned = Boolean(isPinned);
        if (reminderAt !== undefined) newNote.reminderAt = reminderAt ? new Date(reminderAt) : null;
        if (reminderTone !== undefined) newNote.reminderTone = reminderTone || "chime";
        if (reminderFired !== undefined) newNote.reminderFired = Boolean(reminderFired);

        let note = await Notes.findById(req.params.id);
        if (!note) {
            return res.status(404).send("Not Found");
        }

        if (note.user.toString() !== req.user.id) {
            return res.status(401).send("Not Allowed");
        }

        note = await Notes.findByIdAndUpdate(req.params.id, { $set: newNote }, { new: true });
        res.json(note);
    } catch (error) {
        console.log(error);
        res.status(500).send("Internal server error");
    }
});

// ROUTE 4: Toggle Pin status using : PUT "/api/notes/togglepin/:id". Login required
router.put('/togglepin/:id', fetchuser, async (req, res) => {
    try {
        let note = await Notes.findById(req.params.id);
        if (!note) {
            return res.status(404).send("Not Found");
        }
        if (note.user.toString() !== req.user.id) {
            return res.status(401).send("Not Allowed");
        }
        note = await Notes.findByIdAndUpdate(
            req.params.id,
            { $set: { isPinned: !note.isPinned } },
            { new: true }
        );
        res.json(note);
    } catch (error) {
        console.log(error);
        res.status(500).send("Internal server error");
    }
});

    //ROUTE 4: Delete an existing Note using : DELETE "/api/notes/updatenote".Login required
    router.delete('/deletenote/:id', fetchuser,  async (req, res) => {
        
            try {
                
            

            // Find the note to be deleted and delete it
            let note = await Notes.findById(req.params.id);
            if(!note){
                return res.status(404).send("Not Found");
            }
            
            //Allow dleletion only if user owns this Note
            if(note.user.toString() !== req.user.id){
                return res.status(401).send("Not Allowed");
            }

            note = await Notes.findByIdAndDelete(req.params.id);
            res.json({"Success":"Note has been deleted", note: note});
        } catch (error) {
                  console.log(error);
        res.status(500).send("enternal server error");
            }
    })
module.exports = router;