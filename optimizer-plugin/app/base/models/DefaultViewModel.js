class DefaultViewModel {
    observers = []

    /**
     * @type {Function} observer
     */
    _addObserver(observer) {
        this.observers.push(observer)
    }

    notifyObservers() {
        this.observers.forEach(observer => observer())
    }
}