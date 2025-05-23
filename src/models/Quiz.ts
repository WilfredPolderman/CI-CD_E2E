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

    public constructor(duration: number) {
        this.quizDuration = duration
        this.totalAmountOfQuestionToBeAsked = 0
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
        console.log(this.players[this.currentPlayerIndex].score + 1)
        return this.players[this.currentPlayerIndex].updateScore(amount)
    }

    public setQuestionMode(mode: QuestionMode) {
        this.questionMode = mode
    }

    private updateTotalAmountOfQuestionToBeAsked() {
        this.totalAmountOfQuestionToBeAsked = this.getAmountOfPlayers() * this.questions.length
    }

    public addQuestion(q: Question) {
        this.questions.push(q)
        this.updateTotalAmountOfQuestionToBeAsked()
    }

    public addPlayer(name: string) {
        this.players.push(new Player(name))
    }

    private getAmountOfPlayers() {
        return this.players.length;
     }

    public removePlayer(name: string) {
        const index = this.players.findIndex(player => player.name === name)
        if (index !== -1) {
            this.players.splice(index, 1)
        }
    }

    public startQuiz() {
        this.isRunning = true
        this.currentQuestionIndex = 0
        this.currentPlayerIndex = 0
        this.amountOfQuestionsAlreadyAsked = 0
        this.updateTotalAmountOfQuestionToBeAsked();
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

        if (this.amountOfQuestionsAlreadyAsked >= this.totalAmountOfQuestionToBeAsked -1) {
            this.endQuiz()
            return
        }

        this.amountOfQuestionsAlreadyAsked++

        if(this.currentQuestionIndex < this.questions.length - 1)
        {
            this.currentQuestionIndex++;
        } else if(this.currentPlayerIndex < this.getAmountOfPlayers() - 1) {
            this.currentPlayerIndex++;
            this.currentQuestionIndex = 0;
        }
    }

    private shuffleAnswersInQuestions() {

     }

    private endQuiz() {
        this.isRunning = false;
    }

    public setGameMode(gameMode: GameMode, amountOfPlayers: number) {
        this.gameMode = gameMode
        this.numberOfPlayers = amountOfPlayers
    }

    public sortPlayersByScore() {

        if (!this.players || this.players.length === 0) {
            return []
        }

        return this.players.sort((a, b) => b.score - a.score)
    }

    public resetGame() {
        this.isRunning = false
        this.currentQuestionIndex = 0
        this.currentPlayerIndex = 0
        this.amountOfQuestionsAlreadyAsked = 0
        this.totalAmountOfQuestionToBeAsked = 0
        this.questions = []
        this.players = []
        this.gameMode = GameMode.Single
        this.questionMode = QuestionMode.Custom
        this.numberOfPlayers = 1
        this.quizDuration = 0
    }
}
