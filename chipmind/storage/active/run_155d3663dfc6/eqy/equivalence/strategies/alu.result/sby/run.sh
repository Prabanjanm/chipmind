STATUS=ERROR
sby -f alu.result.sby > /dev/null && STATUS=$(awk '{print $1}' alu.result/status)
echo $STATUS > status
case $STATUS in
    PASS)
        echo "Proved equivalence of partition 'alu.result' using strategy 'sby'"
    ;;
    FAIL)
        echo "Could not prove equivalence of partition 'alu.result' using strategy 'sby': partitions not equivalent"
    ;;
    UNKNOWN)
        echo "Could not prove equivalence of partition 'alu.result' using strategy 'sby': equivalence unknown"
    ;;
    TIMEOUT)
        echo "Could not prove equivalence of partition 'alu.result' using strategy 'sby': timeout"
    ;;
    *)
        cat alu.result/ERROR 2> /dev/null
        echo "Execution of strategy 'sby' on partition 'alu.result' encountered an error."
        echo "More details can be found in 'equivalence/strategies/alu.result/sby/alu.result/logfile.txt'."
        exit 1
    ;;
esac
exit 0

