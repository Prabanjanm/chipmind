STATUS=ERROR
sby -f alu_test.result.sby > /dev/null && STATUS=$(awk '{print $1}' alu_test.result/status)
echo $STATUS > status
case $STATUS in
    PASS)
        echo "Proved equivalence of partition 'alu_test.result' using strategy 'sby'"
    ;;
    FAIL)
        echo "Could not prove equivalence of partition 'alu_test.result' using strategy 'sby': partitions not equivalent"
    ;;
    UNKNOWN)
        echo "Could not prove equivalence of partition 'alu_test.result' using strategy 'sby': equivalence unknown"
    ;;
    TIMEOUT)
        echo "Could not prove equivalence of partition 'alu_test.result' using strategy 'sby': timeout"
    ;;
    *)
        cat alu_test.result/ERROR 2> /dev/null
        echo "Execution of strategy 'sby' on partition 'alu_test.result' encountered an error."
        echo "More details can be found in 'equivalence/strategies/alu_test.result/sby/alu_test.result/logfile.txt'."
        exit 1
    ;;
esac
exit 0

