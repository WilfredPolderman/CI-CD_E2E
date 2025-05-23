import Question from "./Question";
import Player from "./Player";
import { QuestionMode } from "../types/enum/QuestionMode";
import { GameMode } from "../types/enum/GameMode.ts";

export class Quiz {
    public isRunning: boolean = false;
    public questions: Question[] = [];
    public quizDuration: number = 0;
    public players: Player[] = [];
    private currentQuestionIndex: number = 0;
    private currentPlayerIndex: number = 0;
    private gameMode: GameMode = GameMode.Single;
    private questionMode: QuestionMode = QuestionMode.Custom;
    private numberOfPlayers: number = 1;
    private totalAmountOfQuestionToBeAsked: number = 0;
    private amountOfQuestionsAlreadyAsked: number = 0;

    public constructor(duration: number, totalQuestions: number) {
        this.quizDuration = duration
        this.totalAmountOfQuestionToBeAsked = totalQuestions
    }

    public getGameMode(): GameMode { return this.gameMode }

    public getQuestionMode(): QuestionMode { return this.questionMode }

    public getNumberOfPlayers(): number { return this.numberOfPlayers }

    public getCurrentPlayerName(): string {
        return this.players[this.currentPlayerIndex].name
    }

    public getCurrentQuestion() {
        return this.questions[this.currentQuestionIndex]
    }

    public updateCurrentPlayerScore(amount: number) {
        return this.players[this.currentPlayerIndex].score = amount
    }

    public setQuestionMode(mode: QuestionMode) {
        this.questionMode = mode
    }

    private updateTotalAmountOfQuestionToBeAsked() {
    }

    public addQuestion(q: Question) {
        this.questions.push(q)
    }

    public addPlayer(name: string) {
        this.players.push(new Player(name))
    }

    private getAmountOfPlayers() { }

    public removePlayer(name: string) {
        const index = this.players.findIndex(player => player.name === name)
        if (index !== -1) {
            this.players.splice(index, 1)
        }

    }

    public startQuiz() {
        this.isRunning = true
    }

    public testIfAnswerIsCorrect(answer: string) {

        const currentQuestion = this.getCurrentQuestion()

        if (currentQuestion.answers.find(a => a.text === answer && a.isCorrect)) {
            return true
        } else {
            return false
        }
    }

    public nextQuestion() {

        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex += 1
        }

        if (this.players.length > 1) {
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length

        }
    }

    private shuffleAnswersInQuestions() { }

    private endQuiz() { }

    public setGameMode(gameMode: GameMode, amountOfPlayers: number) {
        this.gameMode = gameMode
        this.numberOfPlayers = amountOfPlayers
    }

    public sortPlayersByScore() { }

    public resetGame() { }
}
