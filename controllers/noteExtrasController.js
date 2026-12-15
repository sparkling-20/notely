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
  duplicateNote
};