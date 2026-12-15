const Note = require("../models/note.model.js");
const { calculateStats } = require("../utils/noteStats.js");

// PATCH /api/notes/:id/pin
const pinNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { isPinned: true }, { new: true });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note pinned", note });
  } catch (error) {
    res.status(500).json({ message: "Failed to pin note", error: error.message });
  }
};

// PATCH /api/notes/:id/unpin
const unpinNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { isPinned: false }, { new: true });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note unpinned", note });
  } catch (error) {
    res.status(500).json({ message: "Failed to unpin note", error: error.message });
  }
};

// PATCH /api/notes/:id/favourite
const favouriteNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { isFavourite: true }, { new: true });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note added to favourites", note });
  } catch (error) {
    res.status(500).json({ message: "Failed to favourite note", error: error.message });
  }
};

// PATCH /api/notes/:id/unfavourite
const unfavouriteNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { isFavourite: false }, { new: true });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note removed from favourites", note });
  } catch (error) {
    res.status(500).json({ message: "Failed to unfavourite note", error: error.message });
  }
};

// PATCH /api/notes/:id/archive
const archiveNote = async (req, res) => {
  try {
    console.log('Archive endpoint hit for ID:', req.params.id);
    console.log('User ID from request:', req.user?.userId);
    
    // Find and update only if user owns the note
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, author: req.user.userId },
      { isArchived: true, archivedAt: new Date(), isPinned: false }, 
      { new: true }
    );
    
    console.log('Note after archive update:', note ? 'Found and updated' : 'Not found');
    if (!note) return res.status(404).json({ message: "Note not found or unauthorized" });
    res.json({ message: "Note archived", note });
  } catch (error) {
    console.error('Archive error:', error);
    res.status(500).json({ message: "Failed to archive note", error: error.message });
  }
};

// PATCH /api/notes/:id/unarchive
const unarchiveNote = async (req, res) => {
  try {
    console.log('Unarchive endpoint hit for ID:', req.params.id);
    console.log('User ID from request:', req.user?.userId);
    
    // Find and update only if user owns the note
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, author: req.user.userId },
      { isArchived: false, archivedAt: null }, 
      { new: true }
    );
    
    console.log('Note after unarchive update:', note ? 'Found and updated' : 'Not found');
    if (!note) return res.status(404).json({ message: "Note not found or unauthorized" });
    res.json({ message: "Note unarchived", note });
  } catch (error) {
    console.error('Unarchive error:', error);
    res.status(500).json({ message: "Failed to unarchive note", error: error.message });
  }
};

// POST /api/notes/:id/duplicate
const duplicateNote = async (req, res) => {
  try {
    const original = await Note.findById(req.params.id);
    if (!original) return res.status(404).json({ message: "Note not found" });

    const { wordCount, readingTime } = calculateStats(original.title, original.content);

    const copy = await Note.create({
      title: `${original.title} (Copy)`,
      content: original.content,
      category: original.category,
      tags: original.tags,
      author: original.author,
      isPinned: false,
      isFavourite: false,
      isArchived: false,
      wordCount,
      readingTime,
    });
    res.status(201).json({ message: "Note duplicated", note: copy });
  } catch (error) {
    res.status(500).json({ message: "Failed to duplicate note", error: error.message });
  }
};
module.exports = {
  pinNote,
  unpinNote,
  favouriteNote,
  unfavouriteNote,
  archiveNote,
  unarchiveNote,
  duplicateNote
};