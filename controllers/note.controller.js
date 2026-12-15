
const Note = require('../models/note.model');

const createNote = async (req, res, next) => {
    try {
        const { title, content, category, tags } = req.body;

        const newNote = new Note({
            title,
            content,
            category,
            tags,
            author: req.user.userId
        });
        

        const savedNote = await newNote.save();

        res.status(201).json({
            success: true,
            message: 'Note created successfully',
            data: {
            _id: savedNote._id,
            title: savedNote.title,
            content: savedNote.content,
            category: savedNote.category,
            tags: savedNote.tags,
            status: savedNote.status,
            wordCount: savedNote.wordCount,
            readingTime: savedNote.readingTime,
             isPinned: savedNote.isPinned,       
             isFavourite: savedNote.isFavourite
}
        });

    } catch (error) {
        next(error);
    }
};

const updateNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, content, category, tags, status } = req.body;

        const updatedNote = await Note.findOneAndUpdate(
            { _id: id, author: req.user.userId },
            { title, content, category, tags, status },
            { new: true, runValidators: true }
        );

        if (!updatedNote) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Note updated successfully',
            data: {
            _id: updatedNote._id,
            title: updatedNote.title,
            content: updatedNote.content,
            category: updatedNote.category,
            tags: updatedNote.tags,
            status: updatedNote.status,
            wordCount: updatedNote.wordCount,
            readingTime: updatedNote.readingTime,
             isPinned: updatedNote.isPinned,       
             isFavourite: updatedNote.isFavourite
}
        });

    } catch (error) {
        next(error);
    }
};

const getAllNote = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            category,
            tag,
            sort = 'newest'
        } = req.query;

        const filter = {
            author: req.user.userId
        };

        if (category) {
            filter.category = category;
        }

        if (tag) {
            filter.tags = tag;
        }

        if (search) {
            filter.$text = { $search: search };
        }

        let sortOptions = { createdAt: -1 };

        if (sort === 'oldest') {
            sortOptions = { createdAt: 1 };
        } else if (sort === 'az') {
            sortOptions = { title: 1 };
        } else if (sort === 'za') {
            sortOptions = { title: -1 };
        }

        if (req.query.pinned === "true") filter.isPinned = true;
        if (req.query.favourite === "true") filter.isFavourite = true;

        const currentPage = Math.max(1, parseInt(page) || 1);
        const pageLimit = Math.max(1, Math.min(100, parseInt(limit) || 10));

        const total = await Note.countDocuments(filter);

        const notes = await Note.find(filter)
            .sort({createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: 'Notes retrieved successfully',
            total,
            page: currentPage,
            limit: pageLimit,
            totalPages: Math.ceil(total / pageLimit),
            data: notes.map(note => ({
                _id: note._id,
                title: note.title,
                content: note.content,
                category: note.category,
                tags: note.tags,
                status: note.status,
                wordCount: note.wordCount,
                readingTime: note.readingTime,
                isPinned: note.isPinned,
                isFavourite: note.isFavourite
            }))
        });

    } catch (error) {
        next(error);
    }
};


const getNoteById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const note = await Note.findOne({
            _id: id,
            author: req.user.userId
        });

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Note retrieved successfully',
            data: {
            _id: note._id,
            title: note.title,
            content: note.content,
            category: note.category,
            tags: note.tags,
            status: note.status,
            wordCount: note.wordCount,
            readingTime: note.readingTime,
                isPinned: note.isPinned,  
                isFavourite: note.isFavourite

}
        });

    } catch (error) {
        next(error);
    }
};

const deleteNote = async (req, res, next) => {
    try {
        const { id } = req.params;

        const deletedNote = await Note.findOneAndDelete({
            _id: id,
            author: req.user.userId
        });

        if (!deletedNote) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Note deleted successfully',
            data: deletedNote
        });

    } catch (error) {
        next(error);
    }
};

const getRecentNote = async (req, res, next) => {
    try {
        const notes = await Note.find({
            author: req.user.userId
        })
            .sort({ createdAt: -1 })
            .limit(10);

        res.status(200).json({
            success: true,
            message: 'Recent notes retrieved successfully',
            data: notes.map(note => ({
            _id: note._id,
            title: note.title,
            content: note.content,
            category: note.category,
            tags: note.tags,
            status: note.status,
            wordCount: note.wordCount,
            readingTime: note.readingTime,
                isPinned: note.isPinned,
                isFavourite: note.isFavourite,
                
                
}))
        });

    } catch (error) {
        next(error);
    }
};

const getAllCategories = async (req, res, next) => {
  try {
    const filter = req.user ? { author: req.user.id || req.user._id } : {};
    const categories = await Note.distinct("category", filter);
    // Remove empty / null categories
    const cleanCategories = categories.filter(Boolean);

    res.status(200).json({
      message: "Categories fetched successfully",
      count: cleanCategories.length,
      categories: cleanCategories
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch categories", error: error.message });
  }
};

const getAllTags = async (req, res, next) => {
  try {
    const filter = req.user ? { author: req.user.id || req.user._id } : {};
    const tags = await Note.distinct("tags", filter);
    // Remove empty / null tags
    const cleanTags = tags.filter(Boolean);

    res.status(200).json({
      message: "Tags fetched successfully",
      count: cleanTags.length,
      tags: cleanTags
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tags", error: error.message });
  }
};

module.exports = {
    createNote,
    getAllNote,
    getNoteById,
    updateNote,
    deleteNote,
    getRecentNote,
    getAllCategories,
    getAllTags
};
