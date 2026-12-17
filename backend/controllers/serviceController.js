
const Service = require("../models/Service");
require("../models/User");

// Add New Service
const addService = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can add services."
            });
        }

        const { serviceName, description, price } = req.body;

        if (!serviceName || price === undefined || price === "") {
            return res.status(400).json({
                success: false,
                message: "Service name and price are required."
            });
        }

        const service = await Service.create({
            provider: req.user.userId,
            serviceName,
            description,
            price
        });

        return res.status(201).json({
            success: true,
            message: "Service added successfully",
            service
        });

    } catch (error) {
        console.error("Add Service Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to add service."
        });
    }
};


// Get My Services
const getMyServices = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can view their services."
            });
        }

        const services = await Service.find({
            provider: req.user.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            services
        });

    } catch (error) {
        console.error("Get Services Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch services."
        });
    }
};


// Get Single Service Details
const getSingleService = async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Only customers can view service details."
            });
        }

        const service = await Service.findOne({
            _id: req.params.id,
            isActive: true
        }).populate(
            "provider",
            "firstName lastName mobile email city area address service experience about isAvailable"
        );

        if (!service || !service.provider || service.provider.isAvailable === false) {
            return res.status(404).json({
                success: false,
                message: "Service not found or provider unavailable."
            });
        }

        return res.status(200).json({
            success: true,
            service
        });

    } catch (error) {
        console.error("Get Single Service Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch service details."
        });
    }
};


// Update My Service
const updateService = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can update services."
            });
        }

        const allowedFields = ["serviceName", "description", "price", "isActive"];
        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const service = await Service.findOneAndUpdate(
            {
                _id: req.params.id,
                provider: req.user.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service
        });

    } catch (error) {
        console.error("Update Service Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update service."
        });
    }
};


// Delete My Service
const deleteService = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can delete services."
            });
        }

        const service = await Service.findOneAndDelete({
            _id: req.params.id,
            provider: req.user.userId
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service deleted successfully"
        });

    } catch (error) {
        console.error("Delete Service Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to delete service."
        });
    }
};


// Get All Available Services for Customers
const getAllServices = async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Only customers can view all services."
            });
        }

        const services = await Service.find({
            isActive: true
        })
        .populate("provider", "firstName lastName mobile city area service isAvailable")
        .sort({ createdAt: -1 });

        const availableServices = services.filter(
            item => item.provider && item.provider.isAvailable !== false
        );

        return res.status(200).json({
            success: true,
            count: availableServices.length,
            services: availableServices
        });

    } catch (error) {
        console.error("Get All Services Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch available services."
        });
    }
};


// Get Public Category Counts for Homepage
const getPublicCategoryCounts = async (req, res) => {
    try {
        const services = await Service.find({
            isActive: true
        }).populate("provider", "_id isAvailable");

        const categories = {
            "Electrician": ["electric", "electrical", "wiring"],
            "Plumber": ["plumb", "pipe", "tap"],
            "Cleaning": ["clean", "housekeeping"],
            "AC repair": ["ac", "air condition"],
            "Carpenter": ["carpent", "wood", "furniture"],
            "Painter": ["paint"],
            "Salon at home": ["salon", "beauty", "hair", "makeup"],
            "Packers & movers": ["pack", "mover", "shifting"]
        };

        const counts = {};

        Object.keys(categories).forEach(category => {
            const providerIds = new Set();

            services.forEach(item => {
                if (!item.provider || item.provider.isAvailable === false) {
                    return;
                }

                const serviceName = item.serviceName.toLowerCase();

                const matches = categories[category].some(keyword =>
                    serviceName.includes(keyword)
                );

                if (matches) {
                    providerIds.add(item.provider._id.toString());
                }
            });

            counts[category] = providerIds.size;
        });

        return res.status(200).json({
            success: true,
            counts
        });

    } catch (error) {
        console.error("Public Category Counts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch category counts."
        });
    }
};


module.exports = {
    addService,
    getMyServices,
    getAllServices,
    getSingleService,
    updateService,
    deleteService,
    getPublicCategoryCounts
};
