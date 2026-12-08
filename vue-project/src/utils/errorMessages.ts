const errorMessages: { [code: string]: string } = {
    DUPLICATE_USERNAME: 'Username is already taken',
    BAD_PICTURE_DATA: 'Drawing data is not valid',
    LOGGED_IN: 'You are already logged in',
    INCORRECT_CREDENTIALS: 'Wrong username or password',
    INVALID_DATA: 'Entered data is not valid',
    NO_SUCH_ENTITY: 'Drawing does not exist',
    NOT_YOURS: 'You can only change your own drawings',
    NOT_AUTHENTICATED: 'Your session has expired, please log in again',
    INTERNAL_ERROR: 'Server error, please try again later'
}

export default errorMessages
