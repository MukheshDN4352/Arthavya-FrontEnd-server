export const validateEmail =(email)=>{
    const regex=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Requires at least 8 chars, one uppercase letter, one lowercase letter, one digit, one special character.
export const PASSWORD_REQUIREMENTS_TEXT =
    "At least 8 characters, with an uppercase letter, a lowercase letter, a number, and a special character";

export const validatePassword =(password)=>{
    const regex=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return regex.test(password);
}

export const getInitials =(name) =>{
    if(!name) return "";

    const words= name.trim().split(/\s+/);
    let initials="";

    for (let i=0 ; i<Math.min(words.length,2); i++){
        initials +=words[i][0];
    }

    return initials.toUpperCase()
}

// ================= EXPENSE / INCOME ATTACHMENTS =================
export const MAX_ATTACHMENTS = 3;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
export const MAX_ATTACHMENT_FILE_SIZE_MB = 8;

export const validateImageFile = (file) => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        return "Only JPG, PNG, and WEBP images are allowed";
    }
    if (file.size > MAX_ATTACHMENT_FILE_SIZE_MB * 1024 * 1024) {
        return `Image must be smaller than ${MAX_ATTACHMENT_FILE_SIZE_MB}MB`;
    }
    return null;
}

export const addThousandsSeperator =(num)=>{
    if(num==null || isNaN(num)) return "";

    const [integerPart,fractionalPart]=num.toString().split(".");
    const formatedInteger=integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    return fractionalPart? `${formatedInteger}.${fractionalPart}`:formatedInteger;
}